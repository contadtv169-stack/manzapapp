'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Store, Plus, Edit3, Trash2, Eye, Link as LinkIcon,
  ShoppingBag, QrCode, ExternalLink, Palette, Layout
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  stock: number;
  isActive: boolean;
}

interface StoreConfig {
  id: string;
  name: string;
  slug: string;
  type: 'bio' | 'menu' | 'store';
  theme: string;
  isActive: boolean;
  customDomain?: string;
}

export default function StorePage() {
  const [activeTab, setActiveTab] = useState<'products' | 'config' | 'preview'>('products');
  const [products, setProducts] = useState<Product[]>([
    {
      id: '1', name: 'Pizza Pepperoni', description: 'Pizza de pepperoni com queijo mozzarella', price: 49.90,
      imageUrl: '', category: 'Pizzas', stock: 50, isActive: true,
    },
    {
      id: '2', name: 'Hambúrguer Artesanal', description: '180g de carne, queijo cheddar, bacon', price: 35.90,
      imageUrl: '', category: 'Hambúrgueres', stock: 30, isActive: true,
    },
    {
      id: '3', name: 'Coca-Cola 2L', description: 'Refrigerante Coca-Cola 2 litros', price: 12.90,
      imageUrl: '', category: 'Bebidas', stock: 100, isActive: true,
    },
  ]);

  const [storeConfig, setStoreConfig] = useState<StoreConfig>({
    id: '1', name: 'Minha Loja Manzap', slug: 'minhaloja', type: 'store', theme: 'dark', isActive: true,
  });

  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', category: '', stock: '' });

  const themes = [
    { id: 'dark', name: 'Dark Futurista', color: 'from-[#050510] to-[#1a1a2e]' },
    { id: 'light', name: 'Clean White', color: 'from-gray-100 to-white' },
    { id: 'gradient', name: 'Gradient Neon', color: 'from-purple-900 to-blue-900' },
    { id: 'minimal', name: 'Minimal Black', color: 'from-black to-gray-900' },
  ];

  const addProduct = () => {
    if (!newProduct.name || !newProduct.price) return;
    setProducts([...products, {
      id: Date.now().toString(),
      name: newProduct.name,
      description: newProduct.description,
      price: parseFloat(newProduct.price),
      imageUrl: '',
      category: newProduct.category,
      stock: parseInt(newProduct.stock) || 999,
      isActive: true,
    }]);
    setNewProduct({ name: '', description: '', price: '', category: '', stock: '' });
    setShowAddProduct(false);
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const storeUrl = `https://manzapapp.netlify.app/s/${storeConfig.slug}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-orbitron text-2xl font-bold text-white">Loja Virtual</h2>
          <p className="text-white/40 text-sm mt-1">Gerencie seus produtos e configure sua loja</p>
        </div>
        <div className="flex items-center gap-3">
          <a href={storeUrl} target="_blank" className="btn-secondary flex items-center gap-2 text-xs">
            <ExternalLink className="w-4 h-4" /> Ver Loja
          </a>
          <button className="btn-primary flex items-center gap-2 text-xs">
            <LinkIcon className="w-4 h-4" /> Copiar Link
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'products', label: 'Produtos', icon: ShoppingBag },
          { id: 'config', label: 'Configuração', icon: Palette },
          { id: 'preview', label: 'Preview', icon: Eye },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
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

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-white font-medium">Produtos ({products.length})</h3>
            <button
              onClick={() => setShowAddProduct(true)}
              className="btn-primary flex items-center gap-2 text-xs"
            >
              <Plus className="w-4 h-4" /> Adicionar Produto
            </button>
          </div>

          {showAddProduct && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-strong rounded-2xl p-6 border border-white/5"
            >
              <h4 className="font-orbitron text-sm font-bold text-white mb-4">Novo Produto</h4>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  placeholder="Nome do produto"
                  value={newProduct.name}
                  onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                />
                <input
                  placeholder="Preço (R$)"
                  type="number"
                  step="0.01"
                  value={newProduct.price}
                  onChange={e => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                />
                <input
                  placeholder="Categoria"
                  value={newProduct.category}
                  onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                />
                <input
                  placeholder="Estoque"
                  type="number"
                  value={newProduct.stock}
                  onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                />
                <textarea
                  placeholder="Descrição"
                  value={newProduct.description}
                  onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="sm:col-span-2 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 h-20 resize-none"
                />
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={() => setShowAddProduct(false)} className="px-4 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white text-sm">
                  Cancelar
                </button>
                <button onClick={addProduct} className="btn-primary text-xs">
                  Salvar Produto
                </button>
              </div>
            </motion.div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-strong rounded-2xl border border-white/5 overflow-hidden group hover:border-[#00f0ff]/20 transition-all"
              >
                <div className="h-40 bg-gradient-to-br from-[#00f0ff]/10 to-[#ff00e5]/10 flex items-center justify-center">
                  <ShoppingBag className="w-12 h-12 text-white/20" />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="text-white font-medium">{product.name}</h4>
                      <p className="text-white/40 text-xs">{product.category}</p>
                    </div>
                    <span className="text-[#00f0ff] font-orbitron font-bold">R$ {product.price.toFixed(2)}</span>
                  </div>
                  <p className="text-white/40 text-xs mb-3 line-clamp-2">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/30">Estoque: {product.stock}</span>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="w-8 h-8 rounded-lg bg-white/5 hover:bg-[#00f0ff]/20 flex items-center justify-center text-white/40 hover:text-[#00f0ff]">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteProduct(product.id)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-red-500/20 flex items-center justify-center text-white/40 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Config Tab */}
      {activeTab === 'config' && (
        <div className="glass-strong rounded-2xl p-6 border border-white/5 space-y-6">
          <div>
            <label className="text-sm text-white/60 mb-2 block">Nome da Loja</label>
            <input
              value={storeConfig.name}
              onChange={e => setStoreConfig({ ...storeConfig, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white"
            />
          </div>
          <div>
            <label className="text-sm text-white/60 mb-2 block">Slug (URL)</label>
            <div className="flex items-center gap-2">
              <span className="text-white/30 text-sm">manzapapp.netlify.app/s/</span>
              <input
                value={storeConfig.slug}
                onChange={e => setStoreConfig({ ...storeConfig, slug: e.target.value })}
                className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white"
              />
            </div>
          </div>
          <div>
            <label className="text-sm text-white/60 mb-2 block">Tipo</label>
            <div className="flex gap-3">
              {['bio', 'menu', 'store'].map(type => (
                <button
                  key={type}
                  onClick={() => setStoreConfig({ ...storeConfig, type: type as any })}
                  className={`px-4 py-2 rounded-xl text-sm capitalize transition-all ${
                    storeConfig.type === type
                      ? 'bg-gradient-to-r from-[#00f0ff]/20 to-[#ff00e5]/20 text-white border border-[#00f0ff]/20'
                      : 'bg-white/5 text-white/40 hover:text-white border border-white/10'
                  }`}
                >
                  {type === 'bio' ? 'Link na Bio' : type === 'menu' ? 'Cardápio' : 'Loja'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm text-white/60 mb-2 block">Tema</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {themes.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => setStoreConfig({ ...storeConfig, theme: theme.id })}
                  className={`p-4 rounded-xl border transition-all ${
                    storeConfig.theme === theme.id
                      ? 'border-[#00f0ff] ring-2 ring-[#00f0ff]/20'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className={`h-16 rounded-lg bg-gradient-to-br ${theme.color} mb-2`} />
                  <span className="text-xs text-white/60">{theme.name}</span>
                </button>
              ))}
            </div>
          </div>
          <button className="btn-primary">Salvar Configurações</button>
        </div>
      )}

      {/* Preview Tab */}
      {activeTab === 'preview' && (
        <div className="glass-strong rounded-2xl border border-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <span className="text-sm text-white/60">Preview da Loja</span>
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/50" />
            </div>
          </div>
          <div className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-3xl mx-auto mb-4">
              {storeConfig.name.charAt(0)}
            </div>
            <h3 className="font-orbitron text-xl font-bold text-white mb-2">{storeConfig.name}</h3>
            <p className="text-white/40 text-sm mb-6">{storeConfig.type === 'store' ? 'Loja Virtual' : storeConfig.type === 'menu' ? 'Cardápio Digital' : 'Link na Bio'}</p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {products.slice(0, 3).map(product => (
                <div key={product.id} className="bg-white/5 rounded-xl p-4 border border-white/5">
                  <div className="h-24 bg-gradient-to-br from-[#00f0ff]/10 to-[#ff00e5]/10 rounded-lg mb-3 flex items-center justify-center">
                    <ShoppingBag className="w-8 h-8 text-white/20" />
                  </div>
                  <h4 className="text-white text-sm font-medium">{product.name}</h4>
                  <p className="text-[#00f0ff] font-orbitron font-bold mt-1">R$ {product.price.toFixed(2)}</p>
                  <button className="w-full mt-3 py-2 rounded-lg bg-gradient-to-r from-[#00f0ff] to-[#ff00e5] text-[#050510] text-xs font-bold">
                    Comprar
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
