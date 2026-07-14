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

// Listar contatos
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { search, status, tag, page = 1, limit = 50 } = req.query;

    let query = supabase
      .from('contacts')
      .select('*', { count: 'exact' })
      .eq('user_id', userId);

    if (search) {
      query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`);
    }
    if (status) query = query.eq('status', status);
    if (tag) query = query.contains('tags', [tag]);

    const offset = (Number(page) - 1) * Number(limit);
    const { data: contacts, error, count } = await query
      .order('last_message_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (error) throw error;

    res.json({
      contacts: contacts || [],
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

// Criar contato
router.post('/', authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      phone: z.string().min(10),
      name: z.string().min(1),
      email: z.string().email().optional(),
      tags: z.array(z.string()).default([]),
      notes: z.string().optional(),
      status: z.enum(['lead', 'customer', 'vip', 'inactive']).default('lead'),
    });

    const data = schema.parse(req.body);
    const userId = req.user.userId;

    const { data: contact, error } = await supabase
      .from('contacts')
      .insert({ ...data, user_id: userId, created_at: new Date().toISOString() })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, contact });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Atualizar contato
router.put('/:contactId', authMiddleware, async (req, res) => {
  try {
    const { contactId } = req.params;
    const updates = req.body;

    const { data: contact, error } = await supabase
      .from('contacts')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', contactId)
      .eq('user_id', req.user.userId)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, contact });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Deletar contato
router.delete('/:contactId', authMiddleware, async (req, res) => {
  try {
    const { contactId } = req.params;

    await supabase
      .from('contacts')
      .delete()
      .eq('id', contactId)
      .eq('user_id', req.user.userId);

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
