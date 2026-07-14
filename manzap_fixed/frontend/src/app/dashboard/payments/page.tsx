'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCard, QrCode, Bitcoin, Wallet, ArrowUpRight,
  ArrowDownRight, Clock, CheckCircle, XCircle, Copy
} from 'lucide-react';

interface Payment {
  id: string;
  gateway: string;
  type: string;
  amount: number;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  description: string;
  createdAt: string;
  qrCode?: string;
  copyPasteKey?: string;
}

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'pix' | 'crypto' | 'card'>('all');
  const [showCreatePayment, setShowCreatePayment] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    gateway: 'krypt' as 'krypt' | 'mercado_pago' | 'abacatepay',
    type: 'pix' as 'pix' | 'crypto' | 'credit_card',
    amount: '',
    description: '',
    payerName: '',
    payerDocument: '',
  });
  const [createdPayment, setCreatedPayment] = useState<Payment | null>(null);

  const payments: Payment[] = [
    { id: '1', gateway: 'krypt', type: 'pix', amount: 49.90, status: 'paid', description: 'Pedido #123 - Pizza', createdAt: '2026-07-13T10:00:00Z' },
    { id: '2', gateway: 'mercado_pago', type: 'pix', amount: 197.90, status: 'pending', description: 'Assinatura Pro', createdAt: '2026-07-13T09:30:00Z' },
    { id: '3', gateway: 'krypt', type: 'crypto', amount: 100.00, status: 'paid', description: 'Pedido #124 - Crypto', createdAt: '2026-07-12T15:00:00Z' },
  ];

  const filteredPayments = activeTab === 'all'
    ? payments
    : payments.filter(p => p.type === activeTab);

  const createPayment = async () => {
    try {
      const token = localStorage.getItem('manzap_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/payments/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          gateway: paymentForm.gateway,
          type: paymentForm.type,
          amount: parseFloat(paymentForm.amount),
          description: paymentForm.description,
          payerName: paymentForm.payerName,
          payerDocument: paymentForm.payerDocument,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCreatedPayment(data.payment);
        setShowCreatePayment(false);
      }
    } catch (e) { console.error(e); }
  };

  const stats = {
    total: payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0),
    pending: payments.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0),
    count: payments.length,
    pixCount: payments.filter(p => p.type === 'pix').length,
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Recebido', value: `R$ ${stats.total.toFixed(2)}`, icon: ArrowDownRight, color: '#00ff88' },
          { label: 'Pendente', value: `R$ ${stats.pending.toFixed(2)}`, icon: Clock, color: '#ffd700' },
          { label: 'Transações', value: stats.count.toString(), icon: CreditCard, color: '#00f0ff' },
          { label: 'PIX', value: stats.pixCount.toString(), icon: QrCode, color: '#ff00e5' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-strong rounded-2xl p-5 border border-white/5"
          >
            <div className="flex items-center justify-between mb-3">
              <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
            </div>
            <div className="text-2xl font-orbitron font-bold text-white">{stat.value}</div>
            <div className="text-white/40 text-xs mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {['all', 'pix', 'crypto', 'card'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-[#00f0ff]/20 to-[#ff00e5]/20 text-white border border-[#00f0ff]/20'
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab === 'all' ? 'Todos' : tab === 'pix' ? 'PIX' : tab === 'crypto' ? 'Crypto' : 'Cartão'}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowCreatePayment(true)}
          className="btn-primary flex items-center gap-2 text-xs"
        >
          <CreditCard className="w-4 h-4" />
          Criar Pagamento
        </button>
      </div>

      {/* Create Payment Modal */}
      {showCreatePayment && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setShowCreatePayment(false)}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="glass-strong rounded-2xl p-6 border border-white/5 w-full max-w-md"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="font-orbitron text-lg font-bold text-white mb-4">Criar Pagamento</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-white/60 mb-1 block">Gateway</label>
                <select
                  value={paymentForm.gateway}
                  onChange={e => setPaymentForm({ ...paymentForm, gateway: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white"
                >
                  <option value="krypt">Krypt Gateway</option>
                  <option value="mercado_pago">Mercado Pago</option>
                  <option value="abacatepay">AbacatePay</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-white/60 mb-1 block">Tipo</label>
                <select
                  value={paymentForm.type}
                  onChange={e => setPaymentForm({ ...paymentForm, type: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white"
                >
                  <option value="pix">PIX</option>
                  <option value="crypto">Crypto</option>
                  <option value="credit_card">Cartão de Crédito</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-white/60 mb-1 block">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={paymentForm.amount}
                  onChange={e => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                  placeholder="49.90"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                />
              </div>
              <div>
                <label className="text-sm text-white/60 mb-1 block">Descrição</label>
                <input
                  value={paymentForm.description}
                  onChange={e => setPaymentForm({ ...paymentForm, description: e.target.value })}
                  placeholder="Pedido #123"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-white/60 mb-1 block">Nome do Pagador</label>
                  <input
                    value={paymentForm.payerName}
                    onChange={e => setPaymentForm({ ...paymentForm, payerName: e.target.value })}
                    placeholder="João Silva"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-1 block">CPF/CNPJ</label>
                  <input
                    value={paymentForm.payerDocument}
                    onChange={e => setPaymentForm({ ...paymentForm, payerDocument: e.target.value })}
                    placeholder="12345678909"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowCreatePayment(false)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white text-sm"
                >
                  Cancelar
                </button>
                <button
                  onClick={createPayment}
                  className="flex-1 btn-primary text-xs"
                >
                  Criar Pagamento
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Created Payment QR */}
      {createdPayment && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-2xl p-6 border border-[#00f0ff]/20 text-center"
        >
          <h3 className="text-white font-medium mb-4">Pagamento Criado!</h3>
          {createdPayment.qrCode && (
            <div className="bg-white p-4 rounded-xl inline-block mb-4">
              <img src={createdPayment.qrCode} alt="QR Code PIX" className="w-48 h-48" />
            </div>
          )}
          {createdPayment.copyPasteKey && (
            <div className="max-w-sm mx-auto">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-white/5 border border-white/10">
                <input
                  value={createdPayment.copyPasteKey}
                  readOnly
                  className="flex-1 bg-transparent text-white text-sm"
                />
                <button className="text-[#00f0ff] hover:text-[#ff00e5] transition-colors">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
          <p className="text-white/40 text-sm mt-4">
            Valor: <span className="text-[#00f0ff] font-bold">R$ {createdPayment.amount.toFixed(2)}</span>
          </p>
        </motion.div>
      )}

      {/* Payments List */}
      <div className="glass-strong rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5">
          <h3 className="font-orbitron text-sm font-bold text-white">Transações</h3>
        </div>
        <div className="divide-y divide-white/5">
          {filteredPayments.map((payment, i) => (
            <motion.div
              key={payment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                payment.type === 'pix' ? 'bg-[#00f0ff]/20 text-[#00f0ff]' :
                payment.type === 'crypto' ? 'bg-[#ffd700]/20 text-[#ffd700]' :
                'bg-[#ff00e5]/20 text-[#ff00e5]'
              }`}>
                {payment.type === 'pix' ? <QrCode className="w-5 h-5" /> :
                 payment.type === 'crypto' ? <Bitcoin className="w-5 h-5" /> :
                 <CreditCard className="w-5 h-5" />}
              </div>
              <div className="flex-1">
                <div className="text-white text-sm font-medium">{payment.description}</div>
                <div className="text-white/40 text-xs capitalize">{payment.gateway} • {payment.type}</div>
              </div>
              <div className="text-right">
                <div className="text-white font-orbitron font-bold">R$ {payment.amount.toFixed(2)}</div>
                <div className="text-white/30 text-xs">{new Date(payment.createdAt).toLocaleDateString('pt-BR')}</div>
              </div>
              <div className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${
                payment.status === 'paid' ? 'bg-green-500/20 text-green-400' :
                payment.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                payment.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                'bg-white/10 text-white/40'
              }`}>
                {payment.status === 'paid' ? <CheckCircle className="w-3 h-3" /> :
                 payment.status === 'pending' ? <Clock className="w-3 h-3" /> :
                 <XCircle className="w-3 h-3" />}
                {payment.status === 'paid' ? 'Pago' : payment.status === 'pending' ? 'Pendente' : payment.status === 'failed' ? 'Falhou' : 'Reembolsado'}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
