'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { 
  MessageCircle, Phone, ShoppingCart, CreditCard, 
  Bot, Zap, Globe, Monitor, Calendar, BarChart3,
  Headphones, Mic, Video, Share2, Lock, Sparkles,
  ArrowRight, Play, Star, Check, ChevronDown, Menu, X
} from 'lucide-react';

// ============================================
// PARTICLES COMPONENT
// ============================================
function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: { x: number; y: number; vx: number; vy: number; size: number; color: string }[] = [];
    const colors = ['#00f0ff', '#ff00e5', '#ffd700', '#00ff88'];

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 3 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    let animationId: number;
    function animate() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas!.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas!.height) p.vy *= -1;

        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx!.fillStyle = p.color;
        ctx!.fill();
        ctx!.shadowBlur = 15;
        ctx!.shadowColor = p.color;

        // Conexões
        particles.slice(i + 1).forEach(p2 => {
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            ctx!.beginPath();
            ctx!.moveTo(p.x, p.y);
            ctx!.lineTo(p2.x, p2.y);
            ctx!.strokeStyle = `rgba(0, 240, 255, ${0.1 * (1 - dist / 150)})`;
            ctx!.lineWidth = 0.5;
            ctx!.stroke();
          }
        });
      });

      animationId = requestAnimationFrame(animate);
    }
    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />;
}

// ============================================
// 3D PHONE MOCKUP
// ============================================
function PhoneMockup() {
  const [currentMessage, setCurrentMessage] = useState(0);
  const messages = [
    { type: 'in', text: 'Oi! Quero pedir uma pizza 🍕', time: '14:30' },
    { type: 'out', text: 'Olá! Temos Pepperoni por R$49,90. Quer adicionar refrigerante?', time: '14:30' },
    { type: 'in', text: 'Sim! E pode entregar em 30min?', time: '14:31' },
    { type: 'out', text: 'Claro! Total R$64,90. Vou enviar o PIX 💳', time: '14:31' },
    { type: 'in', text: 'Pago! Obrigado 😊', time: '14:32' },
    { type: 'out', text: '✅ Pedido confirmado! Chega em 25min 🚀', time: '14:32' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessage(prev => (prev + 1) % messages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      className="relative w-[280px] h-[560px] mx-auto"
      style={{ perspective: 1000 }}
      animate={{ rotateY: [-5, 5, -5], rotateX: [5, -5, 5] }}
      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="absolute inset-0 rounded-[40px] bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1a] border-2 border-white/10 overflow-hidden"
        style={{ 
          boxShadow: '0 25px 50px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,240,255,0.1), inset 0 0 30px rgba(0,240,255,0.05)',
          transformStyle: 'preserve-3d'
        }}
      >
        {/* Screen */}
        <div className="absolute top-5 left-5 right-5 bottom-5 rounded-[30px] bg-[#050510] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#00f0ff] to-[#ff00e5] p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ffd700] to-[#ff6b35] flex items-center justify-center text-lg">
              🦸‍♂️
            </div>
            <div>
              <div className="text-sm font-bold text-[#050510]">Manzap AI</div>
              <div className="text-xs text-[#050510]/70 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Online
              </div>
            </div>
          </div>

          {/* Chat */}
          <div className="flex-1 p-4 flex flex-col gap-3 overflow-hidden">
            {messages.slice(0, currentMessage + 1).map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs ${
                  msg.type === 'in' 
                    ? 'self-start bg-white/10 rounded-bl-sm' 
                    : 'self-end bg-gradient-to-r from-[#00f0ff] to-[#ff00e5] text-[#050510] font-medium rounded-br-sm'
                }`}
              >
                {msg.text}
                <div className={`text-[10px] mt-1 ${msg.type === 'in' ? 'text-white/40' : 'text-[#050510]/60'}`}>
                  {msg.time}
                </div>
              </motion.div>
            ))}

            {/* Typing indicator */}
            {currentMessage < messages.length - 1 && (
              <div className="self-start flex gap-1 p-3 bg-white/10 rounded-2xl rounded-bl-sm">
                <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-2 h-2 bg-[#00f0ff] rounded-full" />
                <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 bg-[#00f0ff] rounded-full" />
                <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 bg-[#00f0ff] rounded-full" />
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-white/5 flex gap-2">
            <div className="flex-1 h-9 bg-white/5 rounded-full flex items-center px-4 text-xs text-white/30">
              Digite uma mensagem...
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#00f0ff] to-[#ff00e5] flex items-center justify-center">
              <Mic className="w-4 h-4 text-[#050510]" />
            </div>
          </div>
        </div>

        {/* Shine effect */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(135deg, transparent 40%, rgba(0,240,255,0.1) 50%, transparent 60%)',
          }}
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
      </div>
    </motion.div>
  );
}

// ============================================
// FEATURE CARD (3D Tilt)
// ============================================
function FeatureCard({ icon: Icon, title, description, delay }: { icon: any; title: string; description: string; delay: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientY - rect.top - rect.height / 2) / 20;
    const y = (rect.width / 2 - (e.clientX - rect.left)) / 20;
    setRotation({ x, y });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative group"
      style={{
        transform: `perspective(1000px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
        transition: 'transform 0.1s ease-out',
      }}
    >
      <div className="glass-strong rounded-3xl p-8 h-full relative overflow-hidden group-hover:border-[#00f0ff]/30 transition-all duration-500">
        {/* Glow border */}
        <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: 'conic-gradient(from 0deg, transparent, #00f0ff, transparent 30%)',
            padding: '1px',
            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'exclude',
            WebkitMaskComposite: 'xor',
          }}
        />

        <div className="relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00f0ff]/20 to-[#ff00e5]/20 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
            <Icon className="w-7 h-7 text-[#00f0ff]" />
          </div>
          <h3 className="font-orbitron text-lg font-bold text-white mb-3">{title}</h3>
          <p className="text-white/60 text-sm leading-relaxed">{description}</p>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================
// PRICING CARD
// ============================================
function PricingCard({ plan, price, period, features, popular, delay }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
      className={`relative rounded-3xl p-8 ${popular ? 'scale-105 z-10' : ''}`}
      style={{
        background: popular 
          ? 'linear-gradient(135deg, rgba(0,240,255,0.1), rgba(255,0,229,0.1))' 
          : 'rgba(255,255,255,0.03)',
        border: popular ? '2px solid #ffd700' : '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#ffd700] to-[#ff6b35] text-[#050510] px-5 py-1 rounded-full text-xs font-bold font-orbitron">
          ⭐ POPULAR
        </div>
      )}

      <h3 className="font-orbitron text-xl font-bold mb-2" style={{ color: popular ? '#ffd700' : '#00f0ff' }}>
        {plan}
      </h3>
      <div className="flex items-baseline gap-1 mb-1">
        <span className="text-4xl font-orbitron font-black gradient-text">{price}</span>
      </div>
      <div className="text-white/40 text-sm mb-6">{period}</div>

      <ul className="space-y-3 mb-8">
        {features.map((f: string, i: number) => (
          <li key={i} className="flex items-center gap-3 text-sm text-white/70">
            <Check className="w-4 h-4 text-[#00f0ff] flex-shrink-0" />
            {f}
          </li>
        ))}
      </ul>

      <button className={`w-full py-3 rounded-full font-orbitron text-sm font-bold transition-all duration-300 ${
        popular 
          ? 'bg-gradient-to-r from-[#00f0ff] to-[#ff00e5] text-[#050510] hover:shadow-[0_0_30px_rgba(0,240,255,0.4)]' 
          : 'border-2 border-[#00f0ff] text-[#00f0ff] hover:bg-[#00f0ff] hover:text-[#050510]'
      }`}>
        Escolher {plan}
      </button>
    </motion.div>
  );
}

// ============================================
// NAVBAR
// ============================================
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Recursos', href: '#features' },
    { label: 'Como Funciona', href: '#how-it-works' },
    { label: 'Preços', href: '#pricing' },
    { label: 'API', href: '#api' },
  ];

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-strong py-3' : 'py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <a href="#" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-xl">
            ⚡
          </div>
          <span className="font-orbitron text-xl font-black gradient-text">MANZAP</span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map(link => (
            <a key={link.href} href={link.href} className="text-sm text-white/70 hover:text-[#00f0ff] transition-colors">
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          <a href="/login" className="text-sm text-white/70 hover:text-white transition-colors">Entrar</a>
          <a href="/register" className="btn-primary text-xs">Começar Grátis</a>
        </div>

        <button className="md:hidden text-white" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden glass-strong mt-3 mx-6 rounded-2xl p-6"
        >
          {navLinks.map(link => (
            <a key={link.href} href={link.href} className="block py-3 text-white/70 hover:text-[#00f0ff]">
              {link.label}
            </a>
          ))}
          <div className="flex gap-4 mt-4 pt-4 border-t border-white/10">
            <a href="/login" className="flex-1 text-center py-2 text-white/70">Entrar</a>
            <a href="/register" className="flex-1 btn-primary text-xs text-center">Começar</a>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
}

// ============================================
// HERO SECTION
// ============================================
function HeroSection() {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -100]);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background glow */}
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full"
        style={{ 
          background: 'radial-gradient(circle, rgba(0,240,255,0.15) 0%, transparent 70%)',
          y: y1,
        }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 4, repeat: Infinity }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6"
          >
            <Sparkles className="w-4 h-4 text-[#ffd700]" />
            <span className="text-sm text-white/80">Novo: Chamadas de Voz com IA 🤖📞</span>
          </motion.div>

          <h1 className="font-orbitron text-5xl md:text-7xl font-black leading-tight mb-6">
            <span className="gradient-text">MANZAP</span>
            <br />
            <span className="text-white">O Superman</span>
            <br />
            <span className="text-white/60">do WhatsApp</span>
          </h1>

          <p className="text-lg text-white/60 mb-8 max-w-lg leading-relaxed">
            Call Center completo, CRM inteligente, Loja Virtual, Link na Bio 3D, 
            Pagamentos integrados e IAs multi-modelo. Tudo no WhatsApp.
          </p>

          <div className="flex flex-wrap gap-4">
            <a href="/register" className="btn-primary flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Começar Grátis
            </a>
            <button className="btn-secondary flex items-center gap-2">
              <Play className="w-5 h-5" />
              Ver Demo
            </button>
          </div>

          <div className="flex items-center gap-6 mt-10">
            <div className="flex -space-x-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-[#050510] bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-xs font-bold">
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <div className="text-sm text-white/50">
              <span className="text-white font-bold">2.500+</span> empresas usando
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          style={{ y: y2 }}
        >
          <PhoneMockup />
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <ChevronDown className="w-6 h-6 text-white/30" />
      </motion.div>
    </section>
  );
}

// ============================================
// FEATURES SECTION
// ============================================
function FeaturesSection() {
  const features = [
    {
      icon: MessageCircle,
      title: 'WhatsApp Multi-Conexão',
      description: 'Conecte via QR Code, Código de Pareamento ou Número. Suporte a mensagens, áudios, imagens, vídeos, documentos e chamadas.',
    },
    {
      icon: Bot,
      title: 'IA Multi-Modelo',
      description: 'Groq, OpenRouter, OpenAI GPT-4o, Claude e ElevenLabs TTS. Seu chatbot fala, ouve e responde como humano.',
    },
    {
      icon: ShoppingCart,
      title: 'Loja & Cardápio Digital',
      description: 'Crie sua loja virtual, cardápio digital e link na bio com design 3D futurista. Venda direto pelo WhatsApp.',
    },
    {
      icon: Phone,
      title: 'Call Center com IA',
      description: 'IA liga para você e você liga para IA. Chamadas de voz com transcrição, gravação e análise de sentimento.',
    },
    {
      icon: CreditCard,
      title: 'Pagamentos Integrados',
      description: 'Krypt Gateway, Mercado Pago, AbacatePay e PixGo. PIX, Crypto e Cartão. Saque automático disponível.',
    },
    {
      icon: Calendar,
      title: 'Agendamentos & CRM',
      description: 'Gestão completa de contatos, funil de vendas, agendamentos automáticos e histórico de interações.',
    },
    {
      icon: Monitor,
      title: 'App Desktop',
      description: 'Baixe o app para Windows, Mac e Linux. Sincronização em tempo real com o servidor Supabase.',
    },
    {
      icon: Share2,
      title: 'Link na Bio 3D',
      description: 'Sites bio, cardápio e loja com design futurista 3D. Personalize cores, fontes e animações.',
    },
  ];

  return (
    <section id="features" className="relative z-10 py-32">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="font-orbitron text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">Super Poderes</span>
          </h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            Tudo que você precisa para dominar o WhatsApp em um só lugar
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <FeatureCard key={i} {...f} delay={i * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// HOW IT WORKS
// ============================================
function HowItWorksSection() {
  const steps = [
    { num: '01', title: 'Conecte seu WhatsApp', desc: 'Escaneie o QR Code, use o código de pareamento ou conecte pelo número. Pronto em segundos.' },
    { num: '02', title: 'Configure sua IA', desc: 'Escolha entre GPT-4o, Claude, Groq ou OpenRouter. Personalize o comportamento do seu chatbot.' },
    { num: '03', title: 'Crie sua Loja', desc: 'Monte seu cardápio digital, link na bio ou loja virtual completa com pagamentos integrados.' },
    { num: '04', title: 'Venda no Automático', desc: 'A IA atende, vende, agenda e cobra. Você só acompanha os resultados no dashboard.' },
  ];

  return (
    <section id="how-it-works" className="relative z-10 py-32">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="font-orbitron text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">Como Funciona</span>
          </h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            4 passos simples para transformar seu WhatsApp em uma máquina de vendas
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative"
            >
              <div className="font-orbitron text-6xl font-black text-white/5 mb-4">{step.num}</div>
              <h3 className="font-orbitron text-xl font-bold text-white mb-3">{step.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{step.desc}</p>
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 -right-4 w-8 h-px bg-gradient-to-r from-[#00f0ff] to-transparent" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// PRICING SECTION
// ============================================
function PricingSection() {
  return (
    <section id="pricing" className="relative z-10 py-32">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="font-orbitron text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">Escolha seu Plano</span>
          </h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            Comece grátis e escale conforme seu negócio cresce
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          <PricingCard
            plan="STARTER"
            price="R$ 39,90"
            period="/mês"
            features={[
              '1 WhatsApp conectado',
              '1.000 mensagens/mês',
              'Chatbot básico (GPT-4o)',
              'Link na Bio',
              'Cardápio Digital',
              'Pagamentos PIX',
              'CRM Básico',
            ]}
            popular={false}
            delay={0}
          />
          <PricingCard
            plan="PRO"
            price="R$ 197,90"
            period="/mês"
            features={[
              '5 WhatsApps conectados',
              'Mensagens ilimitadas',
              'IA Multi-Modelo (Todas)',
              'Loja Virtual Completa',
              'Call Center com IA',
              'Todos os Gateways',
              'CRM Avançado + Funil',
              'Agendamentos Automáticos',
              'App Desktop',
              'White Label',
            ]}
            popular={true}
            delay={0.15}
          />
          <PricingCard
            plan="ENTERPRISE"
            price="Sob Consulta"
            period="personalizado"
            features={[
              'WhatsApps ilimitados',
              'API dedicada',
              'IA customizada',
              'Integrações sob demanda',
              'Suporte 24/7',
              'SLA garantido',
              'On-premise disponível',
            ]}
            popular={false}
            delay={0.3}
          />
        </div>
      </div>
    </section>
  );
}

// ============================================
// API SECTION
// ============================================
function APISection() {
  const codeExample = `// Conectar WhatsApp via QR Code
const response = await fetch('/api/whatsapp/connect/qr', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer TOKEN' },
  body: JSON.stringify({ sessionId: 'sess_123' })
});
const { qrCode } = await response.json();

// Enviar mensagem com IA
await fetch('/api/whatsapp/send-message', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer TOKEN' },
  body: JSON.stringify({
    sessionId: 'sess_123',
    to: '5511999999999',
    text: 'Olá! Como posso ajudar?'
  })
});

// Criar pagamento PIX
await fetch('/api/payments/create', {
  method: 'POST',
  body: JSON.stringify({
    gateway: 'krypt',
    type: 'pix',
    amount: 49.90,
    description: 'Pedido #123'
  })
});`;

  return (
    <section id="api" className="relative z-10 py-32">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-orbitron text-4xl md:text-5xl font-black mb-6">
              API <span className="gradient-text">Poderosa</span>
            </h2>
            <p className="text-white/60 text-lg mb-8 leading-relaxed">
              Integre o Manzap em qualquer sistema. Nossa API RESTful é documentada, 
              testada e pronta para escalar seu negócio.
            </p>

            <div className="space-y-4">
              {[
                'Webhooks para eventos em tempo real',
                'Autenticação JWT segura',
                'SDKs para JavaScript, Python e PHP',
                'Rate limiting inteligente',
                'Documentação interativa (Swagger)',
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#00f0ff]/20 flex items-center justify-center">
                    <Check className="w-3 h-3 text-[#00f0ff]" />
                  </div>
                  <span className="text-white/70 text-sm">{item}</span>
                </div>
              ))}
            </div>

            <a href="/docs" className="inline-flex items-center gap-2 mt-8 text-[#00f0ff] hover:text-[#ff00e5] transition-colors">
              Ver Documentação <ArrowRight className="w-4 h-4" />
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-strong rounded-2xl p-6 overflow-hidden"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-white/30 text-xs ml-2">api-example.js</span>
            </div>
            <pre className="text-xs text-[#00f0ff] overflow-x-auto leading-relaxed">
              <code>{codeExample}</code>
            </pre>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ============================================
// FOOTER
// ============================================
function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/5 py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-xl">
                ⚡
              </div>
              <span className="font-orbitron text-xl font-black gradient-text">MANZAP</span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed">
              O Superman Sônico do WhatsApp. Transforme seu WhatsApp em uma máquina de vendas.
            </p>
          </div>

          <div>
            <h4 className="font-orbitron text-sm font-bold text-white mb-4">Produto</h4>
            <ul className="space-y-2">
              {['WhatsApp API', 'Chatbot IA', 'Loja Virtual', 'Call Center', 'CRM'].map(item => (
                <li key={item}><a href="#" className="text-white/40 hover:text-[#00f0ff] text-sm transition-colors">{item}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-orbitron text-sm font-bold text-white mb-4">Desenvolvedores</h4>
            <ul className="space-y-2">
              {['Documentação', 'API Reference', 'Webhooks', 'SDKs', 'Status'].map(item => (
                <li key={item}><a href="#" className="text-white/40 hover:text-[#00f0ff] text-sm transition-colors">{item}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-orbitron text-sm font-bold text-white mb-4">Empresa</h4>
            <ul className="space-y-2">
              {['Sobre', 'Blog', 'Carreiras', 'Contato', 'Termos'].map(item => (
                <li key={item}><a href="#" className="text-white/40 hover:text-[#00f0ff] text-sm transition-colors">{item}</a></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-sm">© 2026 Manzap. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <span className="text-white/30 text-sm">Feito com</span>
            <span className="text-[#ff00e5]">💜</span>
            <span className="text-white/30 text-sm">no Brasil</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ============================================
// MAIN PAGE
// ============================================
export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#050510]">
      <Particles />
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <PricingSection />
      <APISection />
      <Footer />
    </main>
  );
}
