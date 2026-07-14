'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  MessageSquare, Users, ShoppingBag, CreditCard, Phone,
  BarChart3, Settings, LogOut, Menu, X, Zap, Bot, Calendar,
  Store, Mic, Globe, ChevronLeft, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const menuItems = [
  { icon: BarChart3, label: 'Dashboard', href: '/dashboard' },
  { icon: MessageSquare, label: 'Conversas', href: '/dashboard/conversations' },
  { icon: Phone, label: 'Chamadas', href: '/dashboard/calls' },
  { icon: Users, label: 'Contatos', href: '/dashboard/contacts' },
  { icon: Bot, label: 'Agentes IA', href: '/dashboard/agents' },
  { icon: Store, label: 'Loja', href: '/dashboard/store' },
  { icon: ShoppingBag, label: 'Pedidos', href: '/dashboard/orders' },
  { icon: CreditCard, label: 'Pagamentos', href: '/dashboard/payments' },
  { icon: Calendar, label: 'Agendamentos', href: '/dashboard/appointments' },
  { icon: Globe, label: 'Sites', href: '/dashboard/sites' },
  { icon: Settings, label: 'Configurações', href: '/dashboard/settings' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('manzap_token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => {
        if (data.user) setUser(data.user);
        else router.push('/login');
      })
      .catch(() => router.push('/login'));
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('manzap_token');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#050510] flex">
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.aside
        className={`fixed lg:static inset-y-0 left-0 z-50 glass-strong border-r border-white/5 flex flex-col transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 flex items-center px-4 border-b border-white/5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-lg flex-shrink-0">
            ⚡
          </div>
          {sidebarOpen && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="ml-3 font-orbitron font-black gradient-text text-lg"
            >
              MANZAP
            </motion.span>
          )}
          <button onClick={() => setMobileOpen(false)} className="ml-auto lg:hidden text-white/50">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-[#00f0ff]/20 to-[#ff00e5]/20 text-white border border-[#00f0ff]/20'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-[#00f0ff]' : ''}`} />
                {sidebarOpen && <span className="text-sm font-medium truncate">{item.label}</span>}
                {isActive && sidebarOpen && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#00f0ff]" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/5">
          <div className={`flex items-center gap-3 px-3 py-2 ${sidebarOpen ? '' : 'justify-center'}`}>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ffd700] to-[#ff6b35] flex items-center justify-center text-sm font-bold flex-shrink-0">
              {user?.name?.charAt(0) || '?'}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">{user?.name || 'Usuário'}</div>
                <div className="text-xs text-white/40 truncate">{user?.plan || 'Free'}</div>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 px-3 py-2 mt-2 text-white/40 hover:text-red-400 transition-colors rounded-xl hover:bg-red-500/10 ${
              sidebarOpen ? '' : 'justify-center'
            }`}
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="text-sm">Sair</span>}
          </button>
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 rounded-full bg-[#00f0ff] items-center justify-center text-[#050510]"
        >
          {sidebarOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
      </motion.aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 glass-strong border-b border-white/5 flex items-center px-6 sticky top-0 z-30">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden mr-4 text-white/50">
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="font-orbitron text-lg font-bold text-white">
            {menuItems.find(i => i.href === pathname)?.label || 'Dashboard'}
          </h1>
          <div className="ml-auto flex items-center gap-4">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-white/40">Online</span>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
