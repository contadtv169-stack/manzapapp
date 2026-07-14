import { Router } from 'express';
import { supabase } from '../lib/supabase.js';
import { aiService } from '../services/ai.js';

const router = Router();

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

// Iniciar chamada com IA (WebRTC)
router.post('/start-ai-call', authMiddleware, async (req, res) => {
  try {
    const { contactId, sessionId, agentId } = req.body;
    const userId = req.user.userId;

    // Busca agente
    const { data: agent } = await supabase
      .from('ai_agents')
      .select('*')
      .eq('id', agentId)
      .single();

    // Cria registro de chamada
    const { data: callLog } = await supabase
      .from('call_logs')
      .insert({
        user_id: userId,
        contact_id: contactId,
        session_id: sessionId,
        call_type: 'voice',
        direction: 'outbound',
        status: 'initiated',
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    // Gera saudação com TTS
    const welcomeText = agent?.welcome_message || 'Olá! Sou o assistente virtual do Manzap. Como posso ajudar?';
    const audioBuffer = await aiService.textToSpeech({
      text: welcomeText,
      voiceId: agent?.voice_id || 'Rachel',
    });

    // Upload do áudio
    const fileName = `calls/${callLog.id}_welcome.mp3`;
    const { data: uploadData } = await supabase.storage
      .from('audio-messages')
      .upload(fileName, audioBuffer, { contentType: 'audio/mpeg' });

    const { data: urlData } = supabase.storage.from('audio-messages').getPublicUrl(fileName);

    res.json({
      success: true,
      callId: callLog.id,
      welcomeAudio: urlData.publicUrl,
      agent: {
        name: agent?.name || 'Manzap AI',
        model: agent?.model || 'gpt-4o',
      },
      webrtcConfig: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
        ],
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Processar áudio da chamada (STT + IA + TTS)
router.post('/process-audio', authMiddleware, async (req, res) => {
  try {
    const { callId, audioBase64, agentId } = req.body;

    // Aqui você integraria com um serviço de STT (Speech-to-Text)
    // Por enquanto, simulamos com a mensagem do usuário
    const userMessage = req.body.transcript || 'Mensagem do usuário';

    // Busca agente
    const { data: agent } = await supabase
      .from('ai_agents')
      .select('*')
      .eq('id', agentId)
      .single();

    // Gera resposta com IA
    const response = await aiService.generateText(
      userMessage,
      agent?.model || 'gpt-4o',
      agent?.system_prompt
    );

    // Converte para áudio
    const audioBuffer = await aiService.textToSpeech({
      text: response.text,
      voiceId: agent?.voice_id || 'Rachel',
    });

    const fileName = `calls/${callId}_${Date.now()}.mp3`;
    await supabase.storage.from('audio-messages').upload(fileName, audioBuffer, { contentType: 'audio/mpeg' });
    const { data: urlData } = supabase.storage.from('audio-messages').getPublicUrl(fileName);

    res.json({
      success: true,
      text: response.text,
      audioUrl: urlData.publicUrl,
      model: response.model,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Finalizar chamada
router.post('/end/:callId', authMiddleware, async (req, res) => {
  try {
    const { callId } = req.params;
    const { duration, transcript } = req.body;

    await supabase
      .from('call_logs')
      .update({
        status: 'ended',
        duration,
        transcript,
        ended_at: new Date().toISOString(),
      })
      .eq('id', callId);

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Listar chamadas
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { data: calls } = await supabase
      .from('call_logs')
      .select('*, contacts(name, phone)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    res.json({ calls: calls || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
