import { Router } from 'express';
import { z } from 'zod';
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

// Listar mensagens de uma conversa
router.get('/:conversationId', authMiddleware, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    const { data: messages, error, count } = await supabase
      .from('messages')
      .select('*', { count: 'exact' })
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (error) throw error;

    res.json({
      messages: messages?.reverse() || [],
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: count || 0,
        totalPages: Math.ceil((count || 0) / Number(limit)),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Enviar mensagem
router.post('/', authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      conversationId: z.string(),
      content: z.string().min(1),
      type: z.enum(['text', 'audio', 'image', 'video', 'document']).default('text'),
      mediaUrl: z.string().optional(),
      isAiGenerated: z.boolean().default(false),
    });

    const { conversationId, content, type, mediaUrl, isAiGenerated } = schema.parse(req.body);
    const userId = req.user.userId;

    const { data: message, error } = await supabase
      .from('messages')
      .insert({
        user_id: userId,
        conversation_id: conversationId,
        direction: 'outbound',
        type,
        content,
        media_url: mediaUrl,
        is_ai_generated: isAiGenerated,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    // Atualiza última mensagem da conversa
    await supabase
      .from('conversations')
      .update({
        last_message: content,
        updated_at: new Date().toISOString(),
      })
      .eq('id', conversationId);

    res.json({ success: true, message });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Marcar como lida
router.post('/:messageId/read', authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;

    await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('id', messageId);

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar mensagem
router.delete('/:messageId', authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;

    await supabase
      .from('messages')
      .delete()
      .eq('id', messageId)
      .eq('user_id', req.user.userId);

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
