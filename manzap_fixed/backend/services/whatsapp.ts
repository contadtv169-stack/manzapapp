import { Client, LocalAuth, MessageMedia } from 'whatsapp-web.js';
import qrcode from 'qrcode';
import { EventEmitter } from 'events';
import { supabase } from '../lib/supabase.js';
import { aiService } from './ai.js';

export interface WhatsAppSession {
  id: string;
  userId: string;
  client: Client;
  status: 'connecting' | 'connected' | 'disconnected' | 'error';
  phoneNumber?: string;
  pairingCode?: string;
  qrCode?: string;
  connectionMethod: 'qr' | 'pairing_code' | 'phone_number';
}

export interface IncomingMessage {
  id: string;
  from: string;
  body: string;
  type: 'text' | 'audio' | 'image' | 'video' | 'document' | 'location' | 'call' | 'status';
  timestamp: number;
  hasMedia: boolean;
  mediaUrl?: string;
  isForwarded: boolean;
  isStatus: boolean;
  author?: string;
}

/**
 * WhatsApp Engine - Manzap
 * Conecta via QR Code, Código de Pareamento ou Número de Telefone
 * Suporta: mensagens, áudios, imagens, vídeos, documentos, chamadas, status
 */
export class WhatsAppEngine extends EventEmitter {
  private sessions: Map<string, WhatsAppSession> = new Map();
  private static instance: WhatsAppEngine;

  static getInstance(): WhatsAppEngine {
    if (!WhatsAppEngine.instance) {
      WhatsAppEngine.instance = new WhatsAppEngine();
    }
    return WhatsAppEngine.instance;
  }

  /**
   * Inicia sessão via QR Code
   */
  async startQRSession(userId: string, sessionId: string): Promise<{ qrCode: string }> {
    // Remove sessão existente
    await this.disconnectSession(sessionId);

    const client = new Client({
      authStrategy: new LocalAuth({
        dataPath: `./sessions/${sessionId}`,
      }),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--disable-gpu',
        ],
      },
    });

    const session: WhatsAppSession = {
      id: sessionId,
      userId,
      client,
      status: 'connecting',
      connectionMethod: 'qr',
    };

    this.sessions.set(sessionId, session);
    this.setupEventHandlers(session);

    return new Promise((resolve, reject) => {
      let qrGenerated = false;

      client.on('qr', async (qr: string) => {
        if (!qrGenerated) {
          qrGenerated = true;
          const qrCodeDataUrl = await qrcode.toDataURL(qr);
          session.qrCode = qrCodeDataUrl;

          // Atualiza no banco
          await supabase.from('whatsapp_sessions').upsert({
            id: sessionId,
            user_id: userId,
            status: 'connecting',
            connection_method: 'qr',
            qr_code: qrCodeDataUrl,
            last_activity: new Date().toISOString(),
          });

          this.emit('qr', { sessionId, qrCode: qrCodeDataUrl });
          resolve({ qrCode: qrCodeDataUrl });
        }
      });

      client.initialize().catch(reject);

      // Timeout de 60 segundos
      setTimeout(() => {
        if (!qrGenerated) {
          reject(new Error('Timeout ao gerar QR Code'));
        }
      }, 60000);
    });
  }

  /**
   * Inicia sessão via Código de Pareamento (8 dígitos)
   */
  async startPairingCodeSession(userId: string, sessionId: string, phoneNumber: string): Promise<{ pairingCode: string }> {
    await this.disconnectSession(sessionId);

    const client = new Client({
      authStrategy: new LocalAuth({
        dataPath: `./sessions/${sessionId}`,
      }),
      puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      },
      pairingCodeEnabled: true,
      phoneNumberCountryCode: '55', // Brasil
    });

    const session: WhatsAppSession = {
      id: sessionId,
      userId,
      client,
      status: 'connecting',
      phoneNumber,
      connectionMethod: 'pairing_code',
    };

    this.sessions.set(sessionId, session);
    this.setupEventHandlers(session);

    return new Promise(async (resolve, reject) => {
      try {
        // Solicita código de pareamento
        const pairingCode = await client.requestPairingCode(phoneNumber);
        session.pairingCode = pairingCode;

        // Atualiza no banco
        await supabase.from('whatsapp_sessions').upsert({
          id: sessionId,
          user_id: userId,
          phone_number: phoneNumber,
          status: 'connecting',
          connection_method: 'pairing_code',
          pairing_code: pairingCode,
          last_activity: new Date().toISOString(),
        });

        this.emit('pairingCode', { sessionId, pairingCode, phoneNumber });
        resolve({ pairingCode });

        await client.initialize();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Inicia sessão via Número de Telefone (conexão direta)
   */
  async startPhoneNumberSession(userId: string, sessionId: string, phoneNumber: string): Promise<{ status: string }> {
    await this.disconnectSession(sessionId);

    const client = new Client({
      authStrategy: new LocalAuth({
        dataPath: `./sessions/${sessionId}`,
      }),
      puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      },
    });

    const session: WhatsAppSession = {
      id: sessionId,
      userId,
      client,
      status: 'connecting',
      phoneNumber,
      connectionMethod: 'phone_number',
    };

    this.sessions.set(sessionId, session);
    this.setupEventHandlers(session);

    await supabase.from('whatsapp_sessions').upsert({
      id: sessionId,
      user_id: userId,
      phone_number: phoneNumber,
      status: 'connecting',
      connection_method: 'phone_number',
      last_activity: new Date().toISOString(),
    });

    await client.initialize();
    return { status: 'connecting' };
  }

  /**
   * Configura handlers de eventos da sessão
   */
  private setupEventHandlers(session: WhatsAppSession): void {
    const { client, id: sessionId, userId } = session;

    client.on('ready', async () => {
      session.status = 'connected';
      const info = client.info;

      await supabase.from('whatsapp_sessions').update({
        status: 'connected',
        phone_number: info.wid.user,
        last_activity: new Date().toISOString(),
      }).eq('id', sessionId);

      this.emit('connected', { sessionId, phoneNumber: info.wid.user });
      console.log(`✅ WhatsApp conectado: ${info.wid.user}`);
    });

    client.on('disconnected', async (reason) => {
      session.status = 'disconnected';

      await supabase.from('whatsapp_sessions').update({
        status: 'disconnected',
        last_activity: new Date().toISOString(),
      }).eq('id', sessionId);

      this.emit('disconnected', { sessionId, reason });
      this.sessions.delete(sessionId);
    });

    client.on('auth_failure', async (msg) => {
      session.status = 'error';

      await supabase.from('whatsapp_sessions').update({
        status: 'error',
        last_activity: new Date().toISOString(),
      }).eq('id', sessionId);

      this.emit('error', { sessionId, error: msg });
    });

    // Receber mensagens
    client.on('message_create', async (msg) => {
      await this.handleIncomingMessage(session, msg);
    });

    // Receber áudios
    client.on('message', async (msg) => {
      if (msg.hasMedia && msg.type === 'ptt') {
        await this.handleAudioMessage(session, msg);
      }
    });

    // Chamadas de voz (via links de chamada)
    client.on('call', async (call) => {
      await this.handleCall(session, call);
    });

    // Status/Stories
    client.on('status', async (status) => {
      this.emit('status', { sessionId, status });
    });
  }

  /**
   * Processa mensagem recebida
   */
  private async handleIncomingMessage(session: WhatsAppSession, msg: any): Promise<void> {
    if (msg.fromMe) return; // Ignora mensagens enviadas

    const messageData: IncomingMessage = {
      id: msg.id.id,
      from: msg.from,
      body: msg.body,
      type: this.mapMessageType(msg.type),
      timestamp: msg.timestamp,
      hasMedia: msg.hasMedia,
      isForwarded: msg.isForwarded || false,
      isStatus: msg.isStatus || false,
      author: msg.author,
    };

    // Baixa mídia se houver
    if (msg.hasMedia) {
      try {
        const media = await msg.downloadMedia();
        if (media) {
          const fileName = `${Date.now()}_${msg.id.id}.${media.mimetype.split('/')[1]}`;
          const { data, error } = await supabase.storage
            .from('whatsapp-media')
            .upload(`sessions/${session.id}/${fileName}`, Buffer.from(media.data, 'base64'), {
              contentType: media.mimetype,
            });

          if (!error && data) {
            const { data: urlData } = supabase.storage.from('whatsapp-media').getPublicUrl(data.path);
            messageData.mediaUrl = urlData.publicUrl;
            messageData.mediaType = media.mimetype;
          }
        }
      } catch (e) {
        console.error('Erro ao baixar mídia:', e);
      }
    }

    // Salva no banco
    const contactId = await this.getOrCreateContact(session.userId, msg.from, msg._data?.notifyName);

    await supabase.from('messages').insert({
      user_id: session.userId,
      contact_id: contactId,
      session_id: session.id,
      direction: 'inbound',
      type: messageData.type,
      content: messageData.body,
      media_url: messageData.mediaUrl,
      media_type: messageData.mediaType,
      metadata: { isForwarded: messageData.isForwarded, isStatus: messageData.isStatus },
      created_at: new Date(messageData.timestamp * 1000).toISOString(),
    });

    // Atualiza conversa
    await supabase.from('conversations').upsert({
      user_id: session.userId,
      contact_id: contactId,
      session_id: session.id,
      status: 'active',
      last_message: messageData.body,
      unread_count: 1,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,contact_id' });

    this.emit('message', { sessionId: session.id, message: messageData, contactId });

    // Verifica se tem chatbot ativo
    await this.processAutoReply(session, contactId, messageData);
  }

  /**
   * Processa mensagem de áudio
   */
  private async handleAudioMessage(session: WhatsAppSession, msg: any): Promise<void> {
    try {
      const media = await msg.downloadMedia();
      if (!media) return;

      const fileName = `audio_${Date.now()}_${msg.id.id}.ogg`;
      const { data, error } = await supabase.storage
        .from('whatsapp-media')
        .upload(`sessions/${session.id}/${fileName}`, Buffer.from(media.data, 'base64'), {
          contentType: 'audio/ogg',
        });

      if (!error && data) {
        const { data: urlData } = supabase.storage.from('whatsapp-media').getPublicUrl(data.path);

        const contactId = await this.getOrCreateContact(session.userId, msg.from, msg._data?.notifyName);

        await supabase.from('messages').insert({
          user_id: session.userId,
          contact_id: contactId,
          session_id: session.id,
          direction: 'inbound',
          type: 'audio',
          content: '[Áudio]',
          media_url: urlData.publicUrl,
          media_type: 'audio/ogg',
          duration: msg.duration,
          created_at: new Date(msg.timestamp * 1000).toISOString(),
        });

        this.emit('audio', { sessionId: session.id, audioUrl: urlData.publicUrl, contactId });
      }
    } catch (e) {
      console.error('Erro ao processar áudio:', e);
    }
  }

  /**
   * Processa chamada recebida
   */
  private async handleCall(session: WhatsAppSession, call: any): Promise<void> {
    const contactId = await this.getOrCreateContact(session.userId, call.from);

    await supabase.from('call_logs').insert({
      user_id: session.userId,
      contact_id: contactId,
      session_id: session.id,
      call_type: 'voice',
      direction: 'inbound',
      status: 'initiated',
      call_link: call.isGroup ? undefined : `https://call.whatsapp.com/voice/${call.from}`,
      created_at: new Date().toISOString(),
    });

    this.emit('call', { sessionId: session.id, call });
  }

  /**
   * Processa resposta automática do chatbot
   */
  private async processAutoReply(session: WhatsAppSession, contactId: string, message: IncomingMessage): Promise<void> {
    // Busca agente de IA ativo
    const { data: agents } = await supabase
      .from('ai_agents')
      .select('*')
      .eq('user_id', session.userId)
      .eq('is_active', true)
      .eq('auto_reply', true)
      .single();

    if (!agents) return;

    // Busca histórico
    const { data: history } = await supabase
      .from('messages')
      .select('content, direction')
      .eq('contact_id', contactId)
      .order('created_at', { ascending: false })
      .limit(10);

    const historyTexts = history?.map(h => h.content).reverse() || [];

    // Gera resposta com IA
    const { text, audioUrl } = await aiService.generateChatbotResponse(message.body, {
      contactName: message.from,
      history: historyTexts,
      agentConfig: agents,
    });

    // Envia resposta
    await this.sendMessage(session.id, message.from, text);

    if (audioUrl) {
      await this.sendAudio(session.id, message.from, audioUrl);
    }

    // Salva mensagem de IA
    await supabase.from('messages').insert({
      user_id: session.userId,
      contact_id: contactId,
      session_id: session.id,
      direction: 'outbound',
      type: 'text',
      content: text,
      is_ai_generated: true,
      ai_model: agents.model,
      created_at: new Date().toISOString(),
    });
  }

  /**
   * Envia mensagem de texto
   */
  async sendMessage(sessionId: string, to: string, text: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'connected') {
      throw new Error('Sessão não conectada');
    }

    const chatId = to.includes('@') ? to : `${to}@c.us`;
    await session.client.sendMessage(chatId, text);
  }

  /**
   * Envia áudio (voice note)
   */
  async sendAudio(sessionId: string, to: string, audioUrl: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'connected') {
      throw new Error('Sessão não conectada');
    }

    // Baixa o áudio da URL
    const response = await fetch(audioUrl);
    const audioBuffer = await response.arrayBuffer();

    const media = new MessageMedia('audio/ogg', Buffer.from(audioBuffer).toString('base64'), 'audio.ogg');
    const chatId = to.includes('@') ? to : `${to}@c.us`;

    await session.client.sendMessage(chatId, media, { sendAudioAsVoice: true });
  }

  /**
   * Envia imagem
   */
  async sendImage(sessionId: string, to: string, imageUrl: string, caption?: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'connected') throw new Error('Sessão não conectada');

    const response = await fetch(imageUrl);
    const imageBuffer = await response.arrayBuffer();
    const media = new MessageMedia('image/jpeg', Buffer.from(imageBuffer).toString('base64'), 'image.jpg');

    const chatId = to.includes('@') ? to : `${to}@c.us`;
    await session.client.sendMessage(chatId, media, { caption });
  }

  /**
   * Inicia chamada de voz (envia link de chamada)
   */
  async startVoiceCall(sessionId: string, to: string): Promise<string> {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'connected') throw new Error('Sessão não conectada');

    const callLink = `https://call.whatsapp.com/voice/${to.replace(/[^0-9]/g, '')}`;
    const chatId = to.includes('@') ? to : `${to}@c.us`;

    await session.client.sendMessage(chatId, `🔗 Link para chamada de voz: ${callLink}`);

    return callLink;
  }

  /**
   * Envia mensagem para grupo
   */
  async sendGroupMessage(sessionId: string, groupId: string, text: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'connected') throw new Error('Sessão não conectada');

    const chatId = groupId.includes('@') ? groupId : `${groupId}@g.us`;
    await session.client.sendMessage(chatId, text);
  }

  /**
   * Lista grupos
   */
  async listGroups(sessionId: string): Promise<any[]> {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'connected') throw new Error('Sessão não conectada');

    const chats = await session.client.getChats();
    return chats.filter(c => c.isGroup).map(g => ({
      id: g.id._serialized,
      name: g.name,
      participants: g.participants?.length || 0,
    }));
  }

  /**
   * Desconecta sessão
   */
  async disconnectSession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      try {
        await session.client.destroy();
      } catch (e) {
        console.error('Erro ao destruir cliente:', e);
      }
      this.sessions.delete(sessionId);
    }

    await supabase.from('whatsapp_sessions').update({
      status: 'disconnected',
      last_activity: new Date().toISOString(),
    }).eq('id', sessionId);
  }

  /**
   * Obtém ou cria contato
   */
  private async getOrCreateContact(userId: string, phone: string, name?: string): Promise<string> {
    const { data: existing } = await supabase
      .from('contacts')
      .select('id')
      .eq('user_id', userId)
      .eq('phone', phone)
      .single();

    if (existing) return existing.id;

    const { data: created, error } = await supabase
      .from('contacts')
      .insert({
        user_id: userId,
        phone,
        name: name || phone,
        tags: [],
        status: 'lead',
        funnel_stage: 'new',
        created_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (error) throw error;
    return created!.id;
  }

  /**
   * Mapeia tipo de mensagem
   */
  private mapMessageType(type: string): IncomingMessage['type'] {
    const typeMap: Record<string, IncomingMessage['type']> = {
      'chat': 'text',
      'ptt': 'audio',
      'audio': 'audio',
      'image': 'image',
      'video': 'video',
      'document': 'document',
      'location': 'location',
      'call_log': 'call',
      'status': 'status',
    };
    return typeMap[type] || 'text';
  }

  /**
   * Lista sessões ativas
   */
  getActiveSessions(userId?: string): WhatsAppSession[] {
    const sessions = Array.from(this.sessions.values());
    return userId ? sessions.filter(s => s.userId === userId) : sessions;
  }

  /**
   * Obtém status da sessão
   */
  getSessionStatus(sessionId: string): { status: string; phoneNumber?: string } | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;
    return { status: session.status, phoneNumber: session.phoneNumber };
  }
}

export const whatsappEngine = WhatsAppEngine.getInstance();
