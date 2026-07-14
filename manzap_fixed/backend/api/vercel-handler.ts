import type { VercelRequest, VercelResponse } from '@vercel/node';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({
  origin: [
    'https://manzap.vercel.app',
    'http://localhost:3000',
    'http://localhost:5173',
  ],
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'manzap',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'production',
  });
});

let routesLoaded = false;
const loadRoutes = async () => {
  if (routesLoaded) return;
  const { default: authRoutes } = await import('./auth.js');
  const { default: whatsappRoutes } = await import('./whatsapp.js');
  const { default: messagesRoutes } = await import('./messages.js');
  const { default: contactsRoutes } = await import('./contacts.js');
  const { default: conversationsRoutes } = await import('./conversations.js');
  const { default: paymentsRoutes } = await import('./payments.js');
  const { default: storesRoutes } = await import('./stores.js');
  const { default: aiRoutes } = await import('./ai.js');
  const { default: callRoutes } = await import('./calls.js');
  const { default: dashboardRoutes } = await import('./dashboard.js');
  const { default: webhooksRoutes } = await import('./webhooks.js');

  app.use('/api/auth', authRoutes);
  app.use('/api/whatsapp', whatsappRoutes);
  app.use('/api/messages', messagesRoutes);
  app.use('/api/contacts', contactsRoutes);
  app.use('/api/conversations', conversationsRoutes);
  app.use('/api/payments', paymentsRoutes);
  app.use('/api/stores', storesRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/calls', callRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/webhooks', webhooksRoutes);

  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Erro interno do servidor', message: err.message });
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
  });

  routesLoaded = true;
};

const routesPromise = loadRoutes();

// Vercel Serverless Function entrypoint — every request to /api/* is routed here.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  await routesPromise;
  // Express apps are valid (req, res) => void request handlers, so we can
  // hand Vercel's req/res straight to the Express app instance.
  return (app as any)(req, res);
}
