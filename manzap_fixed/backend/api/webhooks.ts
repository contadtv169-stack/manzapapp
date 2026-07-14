import { Router } from 'express';
import { supabase } from '../lib/supabase.js';

const router = Router();

// Webhook Krypt Gateway - PIX pago
router.post('/krypt/pix', async (req, res) => {
  try {
    const { transactionId, status, amount, metadata } = req.body;

    // Atualiza pagamento
    await supabase
      .from('payments')
      .update({
        status: status === 'paid' ? 'paid' : status,
        paid_at: status === 'paid' ? new Date().toISOString() : null,
        metadata: { ...metadata, webhook_received: new Date().toISOString() },
      })
      .eq('external_id', transactionId);

    res.json({ received: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Webhook Krypt Gateway - Crypto pago
router.post('/krypt/crypto', async (req, res) => {
  try {
    const { transactionId, status, amount, txHash } = req.body;

    await supabase
      .from('payments')
      .update({
        status: status === 'confirmed' ? 'paid' : status,
        paid_at: status === 'confirmed' ? new Date().toISOString() : null,
        metadata: { txHash, webhook_received: new Date().toISOString() },
      })
      .eq('external_id', transactionId);

    res.json({ received: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Webhook Mercado Pago
router.post('/mercado-pago', async (req, res) => {
  try {
    const { data } = req.body;
    const paymentId = data?.id;

    if (!paymentId) return res.status(400).json({ error: 'Payment ID não fornecido' });

    // Consulta status no MP
    const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}` },
    });
    const paymentData = await mpResponse.json();

    await supabase
      .from('payments')
      .update({
        status: paymentData.status === 'approved' ? 'paid' : paymentData.status,
        paid_at: paymentData.status === 'approved' ? new Date().toISOString() : null,
      })
      .eq('external_id', paymentId.toString());

    res.json({ received: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Webhook AbacatePay
router.post('/abacatepay', async (req, res) => {
  try {
    const { payment_id, status } = req.body;

    await supabase
      .from('payments')
      .update({
        status: status === 'paid' ? 'paid' : status,
        paid_at: status === 'paid' ? new Date().toISOString() : null,
      })
      .eq('external_id', payment_id);

    res.json({ received: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
