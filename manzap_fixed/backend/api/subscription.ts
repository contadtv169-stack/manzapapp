import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';
import { paymentService } from '../services/payments.js';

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

// Planos do Manzap SaaS
const PLANS = {
  starter: {
    name: 'Starter',
    price: 39.90,
    description: 'Plano Starter - Manzap',
    features: ['1 WhatsApp', '1000 msgs/mês', 'Chatbot básico', 'Link na Bio'],
  },
  pro: {
    name: 'Pro',
    price: 197.90,
    description: 'Plano Pro - Manzap',
    features: ['5 WhatsApps', 'Mensagens ilimitadas', 'IA Multi-Modelo', 'Loja Virtual', 'Call Center IA'],
  },
};

// Criar assinatura (pagamento do SaaS com Krypt do dono)
router.post('/subscribe', authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      plan: z.enum(['starter', 'pro']),
      billingCycle: z.enum(['monthly', 'yearly']).default('monthly'),
    });

    const { plan, billingCycle } = schema.parse(req.body);
    const userId = req.user.userId;
    const planConfig = PLANS[plan];

    const amount = billingCycle === 'yearly' ? planConfig.price * 10 : planConfig.price;

    // Cria pagamento PIX via Krypt do dono do SaaS
    const payment = await paymentService.createPixKrypt({
      amount,
      description: `${planConfig.description} - ${billingCycle === 'yearly' ? 'Anual' : 'Mensal'}`,
      payerName: req.user.name || 'Cliente Manzap',
      payerEmail: req.user.email,
      type: 'pix',
    }, process.env.KRYPT_SASS_CI, process.env.KRYPT_SASS_CS);

    // Cria assinatura no banco
    const { data: subscription } = await supabase
      .from('subscriptions')
      .insert({
        user_id: userId,
        plan,
        price: amount,
        billing_cycle: billingCycle,
        status: 'pending',
        payment_method: 'krypt_pix',
        next_billing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    // Atualiza usuário com plano pendente
    await supabase
      .from('users')
      .update({
        plan: `${plan}_pending`,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    res.json({
      success: true,
      subscription,
      payment: {
        qrCode: payment.qrCode,
        qrCodeBase64: payment.qrCodeBase64,
        copyPasteKey: payment.copyPasteKey,
        paymentUrl: payment.paymentUrl,
        amount,
        expiresAt: payment.expiresAt,
      },
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Verificar status da assinatura
router.get('/subscription', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    res.json({ subscription: subscription || null });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Cancelar assinatura
router.post('/cancel', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    await supabase
      .from('subscriptions')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .eq('status', 'active');

    await supabase
      .from('users')
      .update({ plan: 'free' })
      .eq('id', userId);

    res.json({ success: true, message: 'Assinatura cancelada' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
