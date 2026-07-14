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

// Dashboard stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Total de contatos
    const { count: totalContacts } = await supabase
      .from('contacts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // Total de mensagens hoje
    const today = new Date().toISOString().split('T')[0];
    const { count: messagesToday } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', today);

    // Total de conversas ativas
    const { count: activeConversations } = await supabase
      .from('conversations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('status', 'active');

    // Total de vendas
    const { data: sales } = await supabase
      .from('payments')
      .select('amount')
      .eq('user_id', userId)
      .eq('status', 'paid');

    const totalSales = sales?.reduce((sum, s) => sum + (s.amount || 0), 0) || 0;

    // Pedidos da loja
    const { count: totalOrders } = await supabase
      .from('store_orders')
      .select('*', { count: 'exact', head: true })
      .eq('store_id', userId);

    res.json({
      totalContacts: totalContacts || 0,
      messagesToday: messagesToday || 0,
      activeConversations: activeConversations || 0,
      totalSales,
      totalOrders: totalOrders || 0,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Gráfico de mensagens (últimos 7 dias)
router.get('/messages-chart', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const days = 7;
    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const { count } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', dateStr)
        .lt('created_at', dateStr + 'T23:59:59');

      data.push({ date: dateStr, count: count || 0 });
    }

    res.json({ data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Funil de vendas
router.get('/funnel', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    const stages = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
    const funnel = [];

    for (const stage of stages) {
      const { count } = await supabase
        .from('contacts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('funnel_stage', stage);

      funnel.push({ stage, count: count || 0 });
    }

    res.json({ funnel });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
