import { Router } from 'express';
import { z } from 'zod';
import { aiService } from '../services/ai.js';
import { supabase } from '../lib/supabase.js';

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

// Gerar texto
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      prompt: z.string().min(1),
      model: z.enum(['gpt-4o', 'gpt-4o-mini', 'claude-3-opus', 'claude-3-sonnet', 'groq-llama3-70b', 'groq-mixtral', 'openrouter-auto']).default('gpt-4o'),
      systemPrompt: z.string().optional(),
    });

    const { prompt, model, systemPrompt } = schema.parse(req.body);
    const response = await aiService.generateText(prompt, model, systemPrompt);
    res.json(response);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Text-to-Speech
router.post('/tts', authMiddleware, async (req, res) => {
  try {
    const { text, voiceId, model } = req.body;
    const audioBuffer = await aiService.textToSpeech({ text, voiceId, model });

    // Upload para Supabase
    const fileName = `tts/${Date.now()}.mp3`;
    const { data, error } = await supabase.storage
      .from('audio-messages')
      .upload(fileName, audioBuffer, { contentType: 'audio/mpeg' });

    if (error) throw error;

    const { data: urlData } = supabase.storage.from('audio-messages').getPublicUrl(data.path);
    res.json({ audioUrl: urlData.publicUrl });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Análise de sentimento
router.post('/sentiment', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    const result = await aiService.analyzeSentiment(text);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Resumo de conversa
router.post('/summarize', authMiddleware, async (req, res) => {
  try {
    const { messages } = req.body;
    const summary = await aiService.summarizeConversation(messages);
    res.json({ summary });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Classificar intenção
router.post('/classify', authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    const intent = await aiService.classifyIntent(message);
    res.json({ intent });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Criar agente de IA
router.post('/agents', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, model, systemPrompt, temperature, maxTokens, autoReply, welcomeMessage, fallbackMessage, useTts, voiceId } = req.body;

    const { data: agent, error } = await supabase
      .from('ai_agents')
      .insert({
        user_id: userId,
        name,
        model,
        system_prompt: systemPrompt,
        temperature: temperature || 0.7,
        max_tokens: maxTokens || 2000,
        is_active: true,
        auto_reply: autoReply || false,
        welcome_message: welcomeMessage,
        fallback_message: fallbackMessage,
        use_tts: useTts || false,
        voice_id: voiceId,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, agent });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Listar agentes
router.get('/agents', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { data: agents } = await supabase
      .from('ai_agents')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    res.json({ agents: agents || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
