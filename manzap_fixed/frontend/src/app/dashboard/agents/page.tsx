'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bot, Plus, Edit3, Trash2, Power, MessageSquare,
  Mic, Brain, Sparkles, Save, X, ChevronDown
} from 'lucide-react';

interface AIAgent {
  id: string;
  name: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  isActive: boolean;
  autoReply: boolean;
  useTts: boolean;
  voiceId: string;
  welcomeMessage: string;
  fallbackMessage: string;
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<AIAgent[]>([
    {
      id: '1', name: 'Atendente Virtual', model: 'gpt-4o',
      systemPrompt: 'Você é um atendente amigável de uma pizzaria. Responda em português do Brasil.',
      temperature: 0.7, isActive: true, autoReply: true, useTts: false,
      voiceId: 'Rachel', welcomeMessage: 'Olá! Bem-vindo à nossa pizzaria! 🍕',
      fallbackMessage: 'Desculpe, não entendi. Pode reformular?',
    },
  ]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingAgent, setEditingAgent] = useState<AIAgent | null>(null);
  const [newAgent, setNewAgent] = useState<Partial<AIAgent>>({
    name: '', model: 'gpt-4o', systemPrompt: '', temperature: 0.7,
    autoReply: false, useTts: false, voiceId: 'Rachel',
    welcomeMessage: '', fallbackMessage: '',
  });

  const models = [
    { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', desc: 'Mais inteligente' },
    { id: 'claude-3-opus', name: 'Claude 3 Opus', provider: 'Anthropic', desc: 'Mais natural' },
    { id: 'groq-llama3-70b', name: 'Groq Llama 3', provider: 'Groq', desc: 'Ultra rápido' },
    { id: 'openrouter-auto', name: 'OpenRouter Auto', provider: 'OpenRouter', desc: 'Multi-modelo' },
  ];

  const voices = ['Rachel', 'Adam', 'Bella', 'Antoni', 'Elli', 'Josh', 'Arnold', 'Domi'];

  const saveAgent = () => {
    if (!newAgent.name || !newAgent.systemPrompt) return;

    if (editingAgent) {
      setAgents(agents.map(a => a.id === editingAgent.id ? { ...a, ...newAgent } as AIAgent : a));
    } else {
      setAgents([...agents, {
        id: Date.now().toString(),
        ...newAgent,
        isActive: true,
      } as AIAgent]);
    }

    setShowCreate(false);
    setEditingAgent(null);
    setNewAgent({
      name: '', model: 'gpt-4o', systemPrompt: '', temperature: 0.7,
      autoReply: false, useTts: false, voiceId: 'Rachel',
      welcomeMessage: '', fallbackMessage: '',
    });
  };

  const toggleAgent = (id: string) => {
    setAgents(agents.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  };

  const deleteAgent = (id: string) => {
    setAgents(agents.filter(a => a.id !== id));
  };

  const editAgent = (agent: AIAgent) => {
    setEditingAgent(agent);
    setNewAgent({ ...agent });
    setShowCreate(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-orbitron text-2xl font-bold text-white">Agentes de IA</h2>
          <p className="text-white/40 text-sm mt-1">Configure seus chatbots inteligentes</p>
        </div>
        <button
          onClick={() => { setShowCreate(true); setEditingAgent(null); }}
          className="btn-primary flex items-center gap-2 text-xs"
        >
          <Plus className="w-4 h-4" />
          Novo Agente
        </button>
      </div>

      {/* Agents Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents.map((agent, i) => (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`glass-strong rounded-2xl border p-5 transition-all ${
              agent.isActive ? 'border-[#00f0ff]/20' : 'border-white/5'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00f0ff]/20 to-[#ff00e5]/20 flex items-center justify-center">
                <Bot className="w-6 h-6 text-[#00f0ff]" />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleAgent(agent.id)}
                  className={`w-10 h-6 rounded-full transition-all relative ${
                    agent.isActive ? 'bg-gradient-to-r from-[#00f0ff] to-[#ff00e5]' : 'bg-white/10'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${
                    agent.isActive ? 'left-5' : 'left-1'
                  }`} />
                </button>
              </div>
            </div>

            <h3 className="text-white font-medium mb-1">{agent.name}</h3>
            <p className="text-white/40 text-xs mb-3">{models.find(m => m.id === agent.model)?.name || agent.model}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {agent.autoReply && (
                <span className="px-2 py-1 rounded-full bg-green-500/10 text-green-400 text-xs flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" /> Auto-resposta
                </span>
              )}
              {agent.useTts && (
                <span className="px-2 py-1 rounded-full bg-[#00f0ff]/10 text-[#00f0ff] text-xs flex items-center gap-1">
                  <Mic className="w-3 h-3" /> Voz
                </span>
              )}
              <span className="px-2 py-1 rounded-full bg-white/5 text-white/40 text-xs">
                Temp: {agent.temperature}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => editAgent(agent)}
                className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white text-xs transition-all flex items-center justify-center gap-1"
              >
                <Edit3 className="w-3 h-3" /> Editar
              </button>
              <button
                onClick={() => deleteAgent(agent.id)}
                className="flex-1 py-2 rounded-xl bg-red-500/5 hover:bg-red-500/20 text-red-400 text-xs transition-all flex items-center justify-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Excluir
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      {showCreate && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowCreate(false)}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="glass-strong rounded-2xl p-6 border border-white/5 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-orbitron text-lg font-bold text-white">
                {editingAgent ? 'Editar Agente' : 'Novo Agente de IA'}
              </h3>
              <button onClick={() => setShowCreate(false)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-white/60 mb-2 block">Nome do Agente</label>
                <input
                  value={newAgent.name}
                  onChange={e => setNewAgent({ ...newAgent, name: e.target.value })}
                  placeholder="Ex: Atendente Virtual"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                />
              </div>

              <div>
                <label className="text-sm text-white/60 mb-2 block">Modelo de IA</label>
                <div className="grid grid-cols-2 gap-3">
                  {models.map(model => (
                    <button
                      key={model.id}
                      onClick={() => setNewAgent({ ...newAgent, model: model.id })}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        newAgent.model === model.id
                          ? 'border-[#00f0ff] bg-[#00f0ff]/10'
                          : 'border-white/10 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className="text-white text-sm font-medium">{model.name}</div>
                      <div className="text-white/40 text-xs">{model.provider}</div>
                      <div className="text-white/30 text-[10px] mt-1">{model.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-2 block">Instruções do Sistema (System Prompt)</label>
                <textarea
                  value={newAgent.systemPrompt}
                  onChange={e => setNewAgent({ ...newAgent, systemPrompt: e.target.value })}
                  placeholder="Ex: Você é um atendente amigável..."
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 h-32 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60 mb-2 block">Mensagem de Boas-vindas</label>
                  <input
                    value={newAgent.welcomeMessage}
                    onChange={e => setNewAgent({ ...newAgent, welcomeMessage: e.target.value })}
                    placeholder="Olá! Como posso ajudar?"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-2 block">Mensagem de Fallback</label>
                  <input
                    value={newAgent.fallbackMessage}
                    onChange={e => setNewAgent({ ...newAgent, fallbackMessage: e.target.value })}
                    placeholder="Desculpe, não entendi..."
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-2 block">Temperatura: {newAgent.temperature}</label>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={newAgent.temperature}
                  onChange={e => setNewAgent({ ...newAgent, temperature: parseFloat(e.target.value) })}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-white/30 mt-1">
                  <span>Preciso</span>
                  <span>Criativo</span>
                </div>
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`w-10 h-6 rounded-full transition-all relative ${
                    newAgent.autoReply ? 'bg-gradient-to-r from-[#00f0ff] to-[#ff00e5]' : 'bg-white/10'
                  }`}>
                    <input
                      type="checkbox"
                      checked={newAgent.autoReply}
                      onChange={e => setNewAgent({ ...newAgent, autoReply: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${
                      newAgent.autoReply ? 'left-5' : 'left-1'
                    }`} />
                  </div>
                  <span className="text-sm text-white/60">Auto-resposta</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`w-10 h-6 rounded-full transition-all relative ${
                    newAgent.useTts ? 'bg-gradient-to-r from-[#00f0ff] to-[#ff00e5]' : 'bg-white/10'
                  }`}>
                    <input
                      type="checkbox"
                      checked={newAgent.useTts}
                      onChange={e => setNewAgent({ ...newAgent, useTts: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${
                      newAgent.useTts ? 'left-5' : 'left-1'
                    }`} />
                  </div>
                  <span className="text-sm text-white/60">Text-to-Speech (ElevenLabs)</span>
                </label>
              </div>

              {newAgent.useTts && (
                <div>
                  <label className="text-sm text-white/60 mb-2 block">Voz (ElevenLabs)</label>
                  <div className="grid grid-cols-4 gap-2">
                    {voices.map(voice => (
                      <button
                        key={voice}
                        onClick={() => setNewAgent({ ...newAgent, voiceId: voice })}
                        className={`py-2 rounded-xl text-xs transition-all ${
                          newAgent.voiceId === voice
                            ? 'bg-gradient-to-r from-[#00f0ff]/20 to-[#ff00e5]/20 text-white border border-[#00f0ff]/20'
                            : 'bg-white/5 text-white/40 hover:text-white border border-white/10'
                        }`}
                      >
                        {voice}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowCreate(false)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white text-sm"
                >
                  Cancelar
                </button>
                <button
                  onClick={saveAgent}
                  className="flex-1 btn-primary flex items-center justify-center gap-2 text-xs"
                >
                  <Save className="w-4 h-4" />
                  {editingAgent ? 'Salvar Alterações' : 'Criar Agente'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
