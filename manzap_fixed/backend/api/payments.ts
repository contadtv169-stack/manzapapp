import { Router } from 'express';
import { z } from 'zod';
import { paymentService } from '../services/payments.js';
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

// Criar pagamento
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      gateway: z.enum(['krypt', 'mercado_pago', 'abacatepay', 'pixgo']),
      type: z.enum(['pix', 'crypto', 'credit_card']),
      amount: z.number().positive(),
      description: z.string(),
      payerName: z.string().optional(),
      payerDocument: z.string().optional(),
      payerEmail: z.string().optional(),
      network: z.string().optional(),
    });

    const data = schema.parse(req.body);
    const userId = req.user.userId;

    // Busca credenciais do usuário
    const { data: user } = await supabase
      .from('users')
      .select('krypt_ci, krypt_cs, mercado_pago_key, abacatepay_key')
      .eq('id', userId)
      .single();

    let result;

    switch (data.gateway) {
      case 'krypt':
        if (data.type === 'pix') {
          result = await paymentService.createPixKrypt(data, user?.krypt_ci, user?.krypt_cs);
        } else {
          result = await paymentService.createCryptoKrypt(data, user?.krypt_ci, user?.krypt_cs);
        }
        break;
      case 'mercado_pago':
        result = await paymentService.createMercadoPago(data, user?.mercado_pago_key || '');
        break;
      case 'abacatepay':
        result = await paymentService.createAbacatePay(data, user?.abacatepay_key || '');
        break;
      case 'pixgo':
        result = await paymentService.createPixGo(data, user?.pixgo_key || '');
        break;
    }

    // Salva no banco
    const { data: payment } = await supabase
      .from('payments')
      .insert({
        user_id: userId,
        gateway: data.gateway,
        type: data.type,
        amount: data.amount,
        currency: 'BRL',
        status: 'pending',
        external_id: result?.externalId,
        description: data.description,
        metadata: result,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    res.json({ success: true, payment: { ...payment, ...result } });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Listar pagamentos
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { status, page = 1, limit = 50 } = req.query;

    let query = supabase
      .from('payments')
      .select('*', { count: 'exact' })
      .eq('user_id', userId);

    if (status) query = query.eq('status', status);

    const offset = (Number(page) - 1) * Number(limit);
    const { data: payments, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (error) throw error;
    res.json({ payments: payments || [], pagination: { page: Number(page), limit: Number(limit), total: count || 0 } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Saque
router.post('/cashout', authMiddleware, async (req, res) => {
  try {
    const { amount, withdrawalMethod, wallet, pixKey, description } = req.body;
    const userId = req.user.userId;

    const { data: user } = await supabase
      .from('users')
      .select('krypt_ci, krypt_cs')
      .eq('id', userId)
      .single();

    const result = await paymentService.cashoutKrypt(
      { amount, withdrawalMethod, wallet, pixKey, description },
      user?.krypt_ci,
      user?.krypt_cs
    );

    res.json({ success: true, result });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
