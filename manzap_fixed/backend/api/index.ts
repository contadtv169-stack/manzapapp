import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';

// Routes
import authRoutes from './auth.js';
import whatsappRoutes from './whatsapp.js';
import messagesRoutes from './messages.js';
import contactsRoutes from './contacts.js';
import conversationsRoutes from './conversations.js';
import paymentsRoutes from './payments.js';
import storesRoutes from './stores.js';
import aiRoutes from './ai.js';
import callRoutes from './calls.js';
import dashboardRoutes from './dashboard.js';
import webhooksRoutes from './webhooks.js';

dotenv.config();

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Middlewares
app.use(helmet());
app.use(cors({
  origin: [process.env.FRONTEND_URL || 'https://manzap.vercel.app', 'http://localhost:3000'],
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// WebSocket para realtime
wss.on('connection', (ws, req) => {
  console.log('🔌 Nova conexão WebSocket');

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());
      // Broadcast para todos os clientes conectados do mesmo user
      wss.clients.forEach(client => {
        if (client !== ws && client.readyState === 1) {
          client.send(JSON.stringify(msg));
        }
      });
    } catch (e) {
      console.error('Erro WebSocket:', e);
    }
  });

  ws.on('close', () => {
    console.log('🔌 Conexão WebSocket fechada');
  });
});

// Export WebSocket para uso em outras rotas
export const broadcast = (data: any) => {
  wss.clients.forEach(client => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(data));
    }
  });
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'manzap' });
});

// Routes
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

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erro interno do servidor', message: err.message });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`⚡ MANZAP API rodando na porta ${PORT}`);
  console.log(`🌐 WebSocket ativo em ws://localhost:${PORT}/ws`);
});

export default app;
