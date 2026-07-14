'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User, CreditCard, Key, Bell, Shield, Globe,
  Save, Check, AlertCircle, Eye, EyeOff,
  Wallet, QrCode, Bitcoin
} from 'lucide-react';

interface UserProfile {
  name: string;
  email: string;
  avatar_url?: string;
  plan: string;
  krypt_ci?: string;
  krypt_cs?: string;
  mercado_pago_key?: string;
  abacatepay_key?: string;
  pixgo_key?: string;
}

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile>({
    name: '', email: '', plan: 'free',
    krypt_ci: '', krypt_cs: '',
    mercado_pago_key: '', abacatepay_key: '', pixgo_key: ''
  });
  const [showKeys, setShowKeys] = useState({
    krypt_ci: false, krypt_cs: false,
    mercado_pago: false, abacatepay: false, pixgo: false
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'payments' | 'notifications' | 'security'>('profile');
  const token = typeof window !== 'undefined' ? localStorage.getItem('manzap_token') : '';

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.user) {
        setProfile(prev => ({ ...prev, ...data.user }));
      }
    } catch (e) { console.error(e); }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profile.name,
          krypt_ci: profile.krypt_ci,
          krypt_cs: profile.krypt_cs,
          mercado_pago_key: profile.mercado_pago_key,
          abacatepay_key: profile.abacatepay_key,
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const tabs = [
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'payments', label: 'Pagamentos', icon: CreditCard },
    { id: 'notifications', label: 'Notificações', icon: Bell },
    { id: 'security', label: 'Segurança', icon: Shield },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="font-orbitron text-2xl font-bold text-white">Configurações</h2>
        <p className="text-white/40 text-sm mt-1">Gerencie sua conta e integrações</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-[#00f0ff]/20 to-[#ff00e5]/20 text-white border border-[#00f0ff]/20'
                : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-2xl p-6 border border-white/5 space-y-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-2xl font-bold">
              {profile.name?.charAt(0) || '?'}
            </div>
            <div>
              <h3 className="text-white font-medium">{profile.name || 'Usuário'}</h3>
              <p className="text-white/40 text-sm">{profile.email}</p>
              <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-[#00f0ff]/10 text-[#00f0ff] text-xs">
                <Globe className="w-3 h-3" />
                Plano {profile.plan}
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-white/60 mb-2 block">Nome</label>
              <input
                value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="text-sm text-white/60 mb-2 block">Email</label>
              <input
                value={profile.email}
                disabled
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/40 cursor-not-allowed"
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* Payments Tab */}
      {activeTab === 'payments' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Krypt Gateway */}
          <div className="glass-strong rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00f0ff]/20 to-[#ff00e5]/20 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-[#00f0ff]" />
              </div>
              <div>
                <h3 className="text-white font-medium">Krypt Gateway</h3>
                <p className="text-white/40 text-xs">PIX e Crypto para seus clientes</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-white/60 mb-2 block">Client ID (CI)</label>
                <div className="relative">
                  <input
                    type={showKeys.krypt_ci ? 'text' : 'password'}
                    value={profile.krypt_ci || ''}
                    onChange={e => setProfile({ ...profile, krypt_ci: e.target.value })}
                    placeholder="krypt_ci_xxx"
                    className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                  />
                  <button
                    onClick={() => setShowKeys({ ...showKeys, krypt_ci: !showKeys.krypt_ci })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
                  >
                    {showKeys.krypt_ci ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm text-white/60 mb-2 block">Client Secret (CS)</label>
                <div className="relative">
                  <input
                    type={showKeys.krypt_cs ? 'text' : 'password'}
                    value={profile.krypt_cs || ''}
                    onChange={e => setProfile({ ...profile, krypt_cs: e.target.value })}
                    placeholder="krypt_cs_xxx"
                    className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                  />
                  <button
                    onClick={() => setShowKeys({ ...showKeys, krypt_cs: !showKeys.krypt_cs })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
                  >
                    {showKeys.krypt_cs ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Mercado Pago */}
          <div className="glass-strong rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#00baff]/20 flex items-center justify-center">
                <QrCode className="w-5 h-5 text-[#00baff]" />
              </div>
              <div>
                <h3 className="text-white font-medium">Mercado Pago</h3>
                <p className="text-white/40 text-xs">PIX e Cartão de crédito</p>
              </div>
            </div>
            <div>
              <label className="text-sm text-white/60 mb-2 block">Access Token</label>
              <div className="relative">
                <input
                  type={showKeys.mercado_pago ? 'text' : 'password'}
                  value={profile.mercado_pago_key || ''}
                  onChange={e => setProfile({ ...profile, mercado_pago_key: e.target.value })}
                  placeholder="TEST-xxx ou APP_USR-xxx"
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                />
                <button
                  onClick={() => setShowKeys({ ...showKeys, mercado_pago: !showKeys.mercado_pago })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
                >
                  {showKeys.mercado_pago ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* AbacatePay */}
          <div className="glass-strong rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                <Bitcoin className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <h3 className="text-white font-medium">AbacatePay</h3>
                <p className="text-white/40 text-xs">PIX com split de pagamentos</p>
              </div>
            </div>
            <div>
              <label className="text-sm text-white/60 mb-2 block">API Key</label>
              <div className="relative">
                <input
                  type={showKeys.abacatepay ? 'text' : 'password'}
                  value={profile.abacatepay_key || ''}
                  onChange={e => setProfile({ ...profile, abacatepay_key: e.target.value })}
                  placeholder="Sua API Key da AbacatePay"
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                />
                <button
                  onClick={() => setShowKeys({ ...showKeys, abacatepay: !showKeys.abacatepay })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
                >
                  {showKeys.abacatepay ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-2xl p-6 border border-white/5 space-y-4"
        >
          {[
            { label: 'Novas mensagens', desc: 'Receber notificação quando chegar mensagem nova', checked: true },
            { label: 'Novos pedidos', desc: 'Notificar quando um pedido for feito na loja', checked: true },
            { label: 'Pagamentos recebidos', desc: 'Alerta quando um pagamento for confirmado', checked: true },
            { label: 'Chamadas perdidas', desc: 'Notificar sobre chamadas não atendidas', checked: false },
            { label: 'Relatórios diários', desc: 'Resumo diário de atividades por email', checked: false },
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5">
              <div>
                <h4 className="text-white text-sm font-medium">{item.label}</h4>
                <p className="text-white/40 text-xs">{item.desc}</p>
              </div>
              <button
                className={`w-12 h-6 rounded-full transition-all relative ${
                  item.checked ? 'bg-gradient-to-r from-[#00f0ff] to-[#ff00e5]' : 'bg-white/10'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${
                  item.checked ? 'left-6' : 'left-0.5'
                }`} />
              </button>
            </div>
          ))}
        </motion.div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-2xl p-6 border border-white/5 space-y-6"
        >
          <div>
            <h3 className="text-white font-medium mb-4">Alterar Senha</h3>
            <div className="space-y-4">
              <input
                type="password"
                placeholder="Senha atual"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
              />
              <input
                type="password"
                placeholder="Nova senha"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
              />
              <input
                type="password"
                placeholder="Confirmar nova senha"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
              />
              <button className="btn-primary text-xs">Alterar Senha</button>
            </div>
          </div>

          <div className="border-t border-white/5 pt-6">
            <h3 className="text-white font-medium mb-4">Sessões Ativas</h3>
            <div className="space-y-3">
              {[
                { device: 'Chrome - Windows', location: 'São Paulo, BR', current: true },
                { device: 'Safari - iPhone', location: 'Rio de Janeiro, BR', current: false },
              ].map((session, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div>
                    <div className="text-white text-sm">{session.device}</div>
                    <div className="text-white/40 text-xs">{session.location}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    {session.current && (
                      <span className="text-xs text-[#00f0ff]">Atual</span>
                    )}
                    <button className="text-red-400 text-xs hover:text-red-300">Revogar</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Save Button */}
      <div className="flex items-center justify-end gap-4">
        {saved && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-green-400 text-sm"
          >
            <Check className="w-4 h-4" />
            Salvo com sucesso!
          </motion.div>
        )}
        <button
          onClick={saveProfile}
          disabled={saving}
          className="btn-primary flex items-center gap-2"
        >
          {saving ? (
            <div className="w-4 h-4 border-2 border-[#050510] border-t-transparent rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </div>
    </div>
  );
}
