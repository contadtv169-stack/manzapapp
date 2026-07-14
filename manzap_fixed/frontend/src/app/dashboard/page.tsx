'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  MessageSquare, Users, ShoppingBag, CreditCard, TrendingUp,
  Phone, Bot, ArrowUpRight, ArrowDownRight, Activity
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';

const statsCards = [
  { label: 'Conversas Ativas', value: '1,234', change: '+12%', up: true, icon: MessageSquare, color: '#00f0ff' },
  { label: 'Contatos', value: '5,678', change: '+8%', up: true, icon: Users, color: '#ff00e5' },
  { label: 'Vendas Hoje', value: 'R$ 3.456', change: '+23%', up: true, icon: CreditCard, color: '#ffd700' },
  { label: 'Pedidos', value: '89', change: '-5%', up: false, icon: ShoppingBag, color: '#00ff88' },
];

const messageData = [
  { name: 'Seg', mensagens: 120 },
  { name: 'Ter', mensagens: 180 },
  { name: 'Qua', mensagens: 150 },
  { name: 'Qui', mensagens: 220 },
  { name: 'Sex', mensagens: 280 },
  { name: 'Sáb', mensagens: 190 },
  { name: 'Dom', mensagens: 140 },
];

const funnelData = [
  { name: 'Novos', value: 400, color: '#00f0ff' },
  { name: 'Contatados', value: 300, color: '#00c8ff' },
  { name: 'Qualificados', value: 200, color: '#0099ff' },
  { name: 'Proposta', value: 150, color: '#ff00e5' },
  { name: 'Negociação', value: 100, color: '#ff44aa' },
  { name: 'Fechados', value: 80, color: '#00ff88' },
];

const pieData = [
  { name: 'PIX', value: 45, color: '#00f0ff' },
  { name: 'Cartão', value: 30, color: '#ff00e5' },
  { name: 'Crypto', value: 15, color: '#ffd700' },
  { name: 'Boleto', value: 10, color: '#00ff88' },
];

function StatCard({ stat, index }: { stat: any; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="glass-strong rounded-2xl p-6 border border-white/5 hover:border-[#00f0ff]/20 transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${stat.color}15` }}>
          <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium ${stat.up ? 'text-green-400' : 'text-red-400'}`}>
          {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {stat.change}
        </div>
      </div>
      <div className="text-2xl font-orbitron font-bold text-white mb-1">{stat.value}</div>
      <div className="text-sm text-white/40">{stat.label}</div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('manzap_token');
    if (!token) return;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat, i) => (
          <StatCard key={i} stat={stat} index={i} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Messages Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-strong rounded-2xl p-6 border border-white/5"
        >
          <h3 className="font-orbitron text-sm font-bold text-white mb-6 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#00f0ff]" />
            Mensagens (7 dias)
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={messageData}>
              <defs>
                <linearGradient id="colorMsg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: '#0a0a1a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                }}
              />
              <Area type="monotone" dataKey="mensagens" stroke="#00f0ff" fillOpacity={1} fill="url(#colorMsg)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Funnel Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-strong rounded-2xl p-6 border border-white/5"
        >
          <h3 className="font-orbitron text-sm font-bold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#ff00e5]" />
            Funil de Vendas
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={funnelData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.3)" fontSize={12} width={80} />
              <Tooltip
                contentStyle={{
                  background: '#0a0a1a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                }}
              />
              <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                {funnelData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Payment Methods + Recent Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-strong rounded-2xl p-6 border border-white/5"
        >
          <h3 className="font-orbitron text-sm font-bold text-white mb-6 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#ffd700]" />
            Métodos de Pagamento
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#0a0a1a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 mt-4 justify-center">
            {pieData.map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                <span className="text-xs text-white/60">{d.name} ({d.value}%)</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="lg:col-span-2 glass-strong rounded-2xl p-6 border border-white/5"
        >
          <h3 className="font-orbitron text-sm font-bold text-white mb-6 flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#00ff88]" />
            Atividade Recente
          </h3>
          <div className="space-y-4">
            {[
              { icon: MessageSquare, text: 'Nova mensagem de João Silva', time: '2 min atrás', color: '#00f0ff' },
              { icon: CreditCard, text: 'Pagamento PIX recebido: R$ 49,90', time: '5 min atrás', color: '#00ff88' },
              { icon: Phone, text: 'Chamada com IA finalizada - 3:45', time: '12 min atrás', color: '#ff00e5' },
              { icon: ShoppingBag, text: 'Novo pedido #1234 - Pizza Pepperoni', time: '18 min atrás', color: '#ffd700' },
              { icon: Users, text: 'Novo contato: Maria Oliveira', time: '25 min atrás', color: '#00f0ff' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${item.color}15` }}>
                  <item.icon className="w-5 h-5" style={{ color: item.color }} />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-white">{item.text}</div>
                  <div className="text-xs text-white/40">{item.time}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
