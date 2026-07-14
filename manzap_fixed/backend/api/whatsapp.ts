import { Router } from 'express';
import { z } from 'zod';
import { whatsappEngine } from '../services/whatsapp.js';
import { supabase } from '../lib/supabase.js';

const router = Router();

// Middleware de auth
const authMiddleware = async (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Token não fornecido' });

  try {
    const jwt = await import('jsonwebtoken');
    req.user = jwt.default.verify(token, process.env.JWT_SECRET || 'manzap_secret');
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
};

// Conectar via QR Code
router.post('/connect/qr', authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const userId = req.user.userId;
    const sid = sessionId || `session_${userId}_${Date.now()}`;

    const { qrCode } = await whatsappEngine.startQRSession(userId, sid);

    res.json({
      sessionId: sid,
      qrCode,
      status: 'connecting',
      method: 'qr',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Conectar via Código de Pareamento
router.post('/connect/pairing-code', authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      phoneNumber: z.string().regex(/^\d{10,15}$/, 'Número inválido'),
      sessionId: z.string().optional(),
    });

    const { phoneNumber, sessionId } = schema.parse(req.body);
    const userId = req.user.userId;
    const sid = sessionId || `session_${userId}_${Date.now()}`;

    const { pairingCode } = await whatsappEngine.startPairingCodeSession(userId, sid, phoneNumber);

    res.json({
      sessionId: sid,
      pairingCode,
      phoneNumber,
      status: 'connecting',
      method: 'pairing_code',
      message: `Digite o código ${pairingCode} no seu WhatsApp para parear`,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Conectar via Número de Telefone
router.post('/connect/phone', authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      phoneNumber: z.string().regex(/^\d{10,15}$/, 'Número inválido'),
      sessionId: z.string().optional(),
    });

    const { phoneNumber, sessionId } = schema.parse(req.body);
    const userId = req.user.userId;
    const sid = sessionId || `session_${userId}_${Date.now()}`;

    const result = await whatsappEngine.startPhoneNumberSession(userId, sid, phoneNumber);

    res.json({
      sessionId: sid,
      phoneNumber,
      status: 'connecting',
      method: 'phone_number',
      ...result,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Status da sessão
router.get('/session/:sessionId', authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const status = whatsappEngine.getSessionStatus(sessionId);

    if (!status) {
      // Busca no banco
      const { data } = await supabase
        .from('whatsapp_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (!data) return res.status(404).json({ error: 'Sessão não encontrada' });
      return res.json(data);
    }

    res.json(status);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Listar sessões do usuário
router.get('/sessions', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    const { data: sessions } = await supabase
      .from('whatsapp_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    res.json({ sessions: sessions || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Desconectar sessão
router.post('/disconnect/:sessionId', authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.params;
    await whatsappEngine.disconnectSession(sessionId);
    res.json({ success: true, message: 'Sessão desconectada' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Enviar mensagem
router.post('/send-message', authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      sessionId: z.string(),
      to: z.string(),
      text: z.string().min(1),
    });

    const { sessionId, to, text } = schema.parse(req.body);

    await whatsappEngine.sendMessage(sessionId, to, text);

    // Salva no banco
    await supabase.from('messages').insert({
      user_id: req.user.userId,
      session_id: sessionId,
      direction: 'outbound',
      type: 'text',
      content: text,
      created_at: new Date().toISOString(),
    });

    res.json({ success: true, message: 'Mensagem enviada' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Enviar áudio
router.post('/send-audio', authMiddleware, async (req, res) => {
  try {
    const { sessionId, to, audioUrl } = req.body;
    await whatsappEngine.sendAudio(sessionId, to, audioUrl);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Enviar imagem
router.post('/send-image', authMiddleware, async (req, res) => {
  try {
    const { sessionId, to, imageUrl, caption } = req.body;
    await whatsappEngine.sendImage(sessionId, to, imageUrl, caption);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Iniciar chamada de voz
router.post('/start-call', authMiddleware, async (req, res) => {
  try {
    const { sessionId, to } = req.body;
    const callLink = await whatsappEngine.startVoiceCall(sessionId, to);

    res.json({
      success: true,
      callLink,
      message: 'Link de chamada enviado',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Listar grupos
router.get('/groups/:sessionId', authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const groups = await whatsappEngine.listGroups(sessionId);
    res.json({ groups });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Enviar mensagem para grupo
router.post('/send-group-message', authMiddleware, async (req, res) => {
  try {
    const { sessionId, groupId, text } = req.body;
    await whatsappEngine.sendGroupMessage(sessionId, groupId, text);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
