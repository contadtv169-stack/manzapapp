'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShoppingBag, MessageCircle, Phone, MapPin, Star, Minus, Plus, X, Check } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  category: string;
}

interface Store {
  id: string;
  name: string;
  slug: string;
  type: 'bio' | 'menu' | 'store';
  theme: string;
  config: any;
  products: Product[];
}

export default function StoreClient() {
  const params = useParams();
  const slug = params?.slug as string;
  const [store, setStore] = useState<Store | null>(null);
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStore();
  }, [slug]);

  const fetchStore = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/stores/public/${slug}`);
      const data = await res.json();
      setStore(data.store);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev =>
      prev.map(item => {
        if (item.product.id === productId) {
          const newQty = Math.max(0, item.quantity + delta);
          return newQty === 0 ? null : { ...item, quantity: newQty };
        }
        return item;
      }).filter(Boolean) as any
    );
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const categories = ['all', ...Array.from(new Set(store?.products.map(p => p.category) || []))];
  const filteredProducts = selectedCategory === 'all'
    ? store?.products || []
    : store?.products.filter(p => p.category === selectedCategory) || [];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050510] flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-[#00f0ff] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-[#050510] flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <h1 className="font-orbitron text-2xl text-white mb-2">Loja não encontrada</h1>
          <p className="text-white/40">Verifique o URL e tente novamente</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050510]">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-strong border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-xl font-bold">
              {store.name.charAt(0)}
            </div>
            <div>
              <h1 className="font-orbitron text-lg font-bold text-white">{store.name}</h1>
              <div className="flex items-center gap-2 text-xs text-white/40">
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-[#ffd700]" /> 4.9
                </span>
                <span>•</span>
                <span>Aberto agora</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowCart(true)}
            className="relative w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-white hover:bg-white/10 transition-all"
          >
            <ShoppingBag className="w-5 h-5" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#00f0ff] text-[#050510] text-xs font-bold flex items-center justify-center">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Categories */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-[#00f0ff] to-[#ff00e5] text-[#050510] font-bold'
                  : 'bg-white/5 text-white/60 hover:text-white border border-white/10'
              }`}
            >
              {cat === 'all' ? 'Todos' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products */}
      <div className="max-w-4xl mx-auto px-4 pb-32">
        <div className="grid sm:grid-cols-2 gap-4">
          {filteredProducts.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-strong rounded-2xl border border-white/5 overflow-hidden group hover:border-[#00f0ff]/20 transition-all"
            >
              <div className="h-48 bg-gradient-to-br from-[#00f0ff]/10 to-[#ff00e5]/10 flex items-center justify-center">
                <ShoppingBag className="w-16 h-16 text-white/10" />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-white font-medium">{product.name}</h3>
                    <p className="text-white/40 text-xs mt-1">{product.description}</p>
                  </div>
                  <span className="text-[#00f0ff] font-orbitron font-bold text-lg">R$ {product.price.toFixed(2)}</span>
                </div>
                <button
                  onClick={() => addToCart(product)}
                  className="w-full mt-3 py-3 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#ff00e5] text-[#050510] font-bold text-sm hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] transition-all"
                >
                  Adicionar ao Carrinho
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* WhatsApp Float */}
      <a
        href={`https://wa.me/?text=Olá! Vi sua loja no Manzap e gostaria de fazer um pedido.`}
        target="_blank"
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform z-40"
      >
        <MessageCircle className="w-7 h-7" />
      </a>

      {/* Cart Drawer */}
      {showCart && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 z-50"
          onClick={() => setShowCart(false)}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            className="absolute right-0 top-0 bottom-0 w-full max-w-md glass-strong border-l border-white/5"
            onClick={e => e.stopPropagation()}
          >
            <div className="h-full flex flex-col">
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h2 className="font-orbitron text-lg font-bold text-white">Carrinho</h2>
                <button onClick={() => setShowCart(false)} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/60 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag className="w-16 h-16 text-white/10 mx-auto mb-4" />
                    <p className="text-white/30">Seu carrinho está vazio</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.product.id} className="flex items-center gap-4 p-4 rounded-xl bg-white/5">
                      <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[#00f0ff]/10 to-[#ff00e5]/10 flex items-center justify-center flex-shrink-0">
                        <ShoppingBag className="w-6 h-6 text-white/20" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-white text-sm font-medium">{item.product.name}</h4>
                        <p className="text-[#00f0ff] font-bold text-sm">R$ {item.product.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => updateQuantity(item.product.id, -1)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/60 hover:text-white">
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-white font-medium w-6 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product.id, 1)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/60 hover:text-white">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button onClick={() => removeFromCart(item.product.id)} className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400 hover:bg-red-500/20">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-6 border-t border-white/5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Total</span>
                    <span className="font-orbitron text-2xl font-bold gradient-text">R$ {cartTotal.toFixed(2)}</span>
                  </div>
                  <button className="w-full py-4 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#ff00e5] text-[#050510] font-orbitron font-bold hover:shadow-[0_0_30px_rgba(0,240,255,0.4)] transition-all flex items-center justify-center gap-2">
                    <Check className="w-5 h-5" />
                    Finalizar Pedido
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
