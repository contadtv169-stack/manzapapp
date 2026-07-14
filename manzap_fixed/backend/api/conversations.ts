import { Router } from 'express';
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

// Listar conversas
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { status, search, page = 1, limit = 50 } = req.query;

    let query = supabase
      .from('conversations')
      .select('*, contacts(name, phone, avatar)', { count: 'exact' })
      .eq('user_id', userId);

    if (status) query = query.eq('status', status);
    if (search) {
      query = query.or(`contacts.name.ilike.%${search}%,contacts.phone.ilike.%${search}%`);
    }

    const offset = (Number(page) - 1) * Number(limit);
    const { data: conversations, error, count } = await query
      .order('updated_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (error) throw error;
    res.json({ conversations: conversations || [], pagination: { page: Number(page), limit: Number(limit), total: count || 0 } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Criar conversa
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { contactId, sessionId } = req.body;
    const userId = req.user.userId;

    const { data: conversation, error } = await supabase
      .from('conversations')
      .insert({
        user_id: userId,
        contact_id: contactId,
        session_id: sessionId,
        status: 'active',
        priority: 'medium',
        tags: [],
        unread_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, conversation });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Atualizar conversa
router.put('/:conversationId', authMiddleware, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { status, priority, assignedTo, tags } = req.body;

    const { data: conversation, error } = await supabase
      .from('conversations')
      .update({
        status,
        priority,
        assigned_to: assignedTo,
        tags,
        updated_at: new Date().toISOString(),
      })
      .eq('id', conversationId)
      .eq('user_id', req.user.userId)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, conversation });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
