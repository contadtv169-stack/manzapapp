import { Router } from 'express';
import { z } from 'zod';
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

// Criar agendamento
router.post('/', authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      contactId: z.string(),
      title: z.string().min(1),
      description: z.string().optional(),
      scheduledAt: z.string().datetime(),
      duration: z.number().default(30),
      type: z.enum(['call', 'meeting', 'followup', 'delivery']).default('meeting'),
      reminderMinutes: z.array(z.number()).default([60, 15]),
    });

    const data = schema.parse(req.body);
    const userId = req.user.userId;

    const { data: appointment, error } = await supabase
      .from('appointments')
      .insert({
        user_id: userId,
        contact_id: data.contactId,
        title: data.title,
        description: data.description,
        scheduled_at: data.scheduledAt,
        duration: data.duration,
        type: data.type,
        reminder_minutes: data.reminderMinutes,
        status: 'scheduled',
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    // Gera lembrete com IA
    const { data: contact } = await supabase
      .from('contacts')
      .select('name, phone')
      .eq('id', data.contactId)
      .single();

    if (contact) {
      const reminderText = await aiService.generateText(
        `Crie uma mensagem curta e amigável de lembrete para ${contact.name} sobre um agendamento: ${data.title} no dia ${new Date(data.scheduledAt).toLocaleString('pt-BR')}.`,
        'gpt-4o-mini'
      );

      // Salva lembrete para envio
      await supabase.from('scheduled_messages').insert({
        user_id: userId,
        contact_id: data.contactId,
        content: reminderText.text,
        scheduled_at: new Date(new Date(data.scheduledAt).getTime() - 60 * 60 * 1000).toISOString(),
        status: 'pending',
      });
    }

    res.json({ success: true, appointment });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Listar agendamentos
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { status, from, to } = req.query;

    let query = supabase
      .from('appointments')
      .select('*, contacts(name, phone)')
      .eq('user_id', userId);

    if (status) query = query.eq('status', status);
    if (from) query = query.gte('scheduled_at', from);
    if (to) query = query.lte('scheduled_at', to);

    const { data: appointments, error } = await query
      .order('scheduled_at', { ascending: true });

    if (error) throw error;
    res.json({ appointments: appointments || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar agendamento
router.put('/:appointmentId', authMiddleware, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const updates = req.body;

    const { data: appointment, error } = await supabase
      .from('appointments')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', appointmentId)
      .eq('user_id', req.user.userId)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, appointment });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Cancelar agendamento
router.post('/:appointmentId/cancel', authMiddleware, async (req, res) => {
  try {
    const { appointmentId } = req.params;

    await supabase
      .from('appointments')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('id', appointmentId)
      .eq('user_id', req.user.userId);

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
