import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'manzap_secret';

// Registro
router.post('/register', async (req, res) => {
  try {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(6),
      name: z.string().min(2),
    });

    const { email, password, name } = schema.parse(req.body);

    // Verifica se email existe
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existing) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data: user, error } = await supabase
      .from('users')
      .insert({
        email,
        name,
        password_hash: hashedPassword,
        plan: 'free',
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    const token = jwt.sign(
      { userId: user.id, email: user.email, plan: user.plan },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, plan: user.plan },
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, plan: user.plan },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        avatar_url: user.avatar_url,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Perfil
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Token não fornecido' });

    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const { data: user } = await supabase
      .from('users')
      .select('id, email, name, avatar_url, plan, plan_expires_at, created_at')
      .eq('id', decoded.userId)
      .single();

    if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });

    res.json({ user });
  } catch (error: any) {
    res.status(401).json({ error: 'Token inválido' });
  }
});

// Atualizar perfil
router.put('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Token não fornecido' });

    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const { name, avatar_url, krypt_ci, krypt_cs, mercado_pago_key, abacatepay_key } = req.body;

    const { data: user, error } = await supabase
      .from('users')
      .update({
        name,
        avatar_url,
        krypt_ci,
        krypt_cs,
        mercado_pago_key,
        abacatepay_key,
        updated_at: new Date().toISOString(),
      })
      .eq('id', decoded.userId)
      .select()
      .single();

    if (error) throw error;
    res.json({ user });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
