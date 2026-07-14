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

// Criar loja/site
router.post('/', authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      slug: z.string().regex(/^[a-z0-9-]+$/),
      type: z.enum(['bio', 'menu', 'store']),
      theme: z.string().default('default'),
      config: z.any().default({}),
      customDomain: z.string().optional(),
    });

    const data = schema.parse(req.body);
    const userId = req.user.userId;

    const { data: store, error } = await supabase
      .from('stores')
      .insert({
        user_id: userId,
        ...data,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, store });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Listar lojas
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { data: stores, error } = await supabase
      .from('stores')
      .select('*, store_products(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ stores: stores || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Obter loja pública (sem auth)
router.get('/public/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const { data: store } = await supabase
      .from('stores')
      .select('*, store_products(*)')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (!store) return res.status(404).json({ error: 'Loja não encontrada' });
    res.json({ store });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Adicionar produto
router.post('/:storeId/products', authMiddleware, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { name, description, price, comparePrice, imageUrl, category, stock } = req.body;

    const { data: product, error } = await supabase
      .from('store_products')
      .insert({
        store_id: storeId,
        name,
        description,
        price,
        compare_price: comparePrice,
        image_url: imageUrl,
        category,
        stock: stock || 999,
        is_active: true,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, product });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Criar pedido
router.post('/orders', async (req, res) => {
  try {
    const { storeId, contactId, items, total, shippingAddress } = req.body;

    const { data: order, error } = await supabase
      .from('store_orders')
      .insert({
        store_id: storeId,
        contact_id: contactId,
        items,
        total,
        status: 'pending',
        shipping_address: shippingAddress,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, order });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
