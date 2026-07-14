'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Mic, PhoneCall, Video, MoreVertical,
  Search, Check, CheckCheck, Bot, Paperclip
} from 'lucide-react';

interface Conversation {
  id: string;
  contact: { name: string; phone: string };
  lastMessage: string;
  unreadCount: number;
  updatedAt: string;
}

interface Message {
  id: string;
  direction: 'inbound' | 'outbound';
  type: string;
  content: string;
  mediaUrl?: string;
  isRead: boolean;
  isAiGenerated: boolean;
  createdAt: string;
}

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showAiOptions, setShowAiOptions] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const token = typeof window !== 'undefined' ? localStorage.getItem('manzap_token') : '';

  useEffect(() => { fetchConversations(); }, []);
  useEffect(() => { if (selectedConversation) fetchMessages(selectedConversation); }, [selectedConversation]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const fetchConversations = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/conversations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setConversations(data.conversations || []);
    } catch (e) { console.error(e); }
  };

  const fetchMessages = async (conversationId: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/messages/${conversationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (e) { console.error(e); }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ conversationId: selectedConversation, content: newMessage, type: 'text' }),
      });
      setNewMessage('');
      fetchMessages(selectedConversation);
    } catch (e) { console.error(e); }
  };

  const filteredConversations = conversations.filter(c =>
    c.contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.contact.phone.includes(searchQuery)
  );

  const selectedConv = conversations.find(c => c.id === selectedConversation);

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4">
      {/* Conversations List */}
      <div className="w-80 glass-strong rounded-2xl border border-white/5 flex flex-col">
        <div className="p-4 border-b border-white/5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input type="text" placeholder="Buscar conversas..." value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-white/20 focus:border-[#00f0ff] focus:outline-none" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conv, i) => (
            <motion.button key={conv.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedConversation(conv.id)}
              className={`w-full p-4 flex items-center gap-3 hover:bg-white/5 transition-colors border-b border-white/5 ${selectedConversation === conv.id ? 'bg-white/10 border-l-2 border-l-[#00f0ff]' : ''}`}>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-sm font-bold flex-shrink-0">
                {conv.contact.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-white truncate">{conv.contact.name}</span>
                  <span className="text-xs text-white/30">{new Date(conv.updatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-white/40 truncate">{conv.lastMessage}</span>
                  {conv.unreadCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-[#00f0ff] text-[#050510] text-xs font-bold flex items-center justify-center flex-shrink-0">{conv.unreadCount}</span>
                  )}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 glass-strong rounded-2xl border border-white/5 flex flex-col">
        {selectedConversation && selectedConv ? (
          <>
            <div className="h-16 px-6 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-sm font-bold">
                  {selectedConv.contact.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-medium text-white">{selectedConv.contact.name}</div>
                  <div className="text-xs text-green-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400" />Online
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="w-9 h-9 rounded-xl bg-white/5 hover:bg-[#00f0ff]/20 flex items-center justify-center text-white/60 hover:text-[#00f0ff] transition-all">
                  <PhoneCall className="w-4 h-4" />
                </button>
                <button className="w-9 h-9 rounded-xl bg-white/5 hover:bg-[#ff00e5]/20 flex items-center justify-center text-white/60 hover:text-[#ff00e5] transition-all">
                  <Video className="w-4 h-4" />
                </button>
                <button className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg) => (
                <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] flex flex-col ${msg.direction === 'outbound' ? 'items-end' : 'items-start'}`}>
                    <div className={`px-4 py-2.5 rounded-2xl ${
                      msg.direction === 'outbound'
                        ? 'bg-gradient-to-r from-[#00f0ff] to-[#ff00e5] text-[#050510] rounded-br-sm'
                        : 'bg-white/10 text-white rounded-bl-sm'
                    }`}>
                      {msg.isAiGenerated && (
                        <div className="flex items-center gap-1 mb-1">
                          <Bot className="w-3 h-3" />
                          <span className="text-[10px] font-medium opacity-70">IA</span>
                        </div>
                      )}
                      <p className="text-sm">{msg.content}</p>
                      {msg.mediaUrl && msg.type === 'audio' && (
                        <audio controls className="w-full max-w-[200px] mt-2" src={msg.mediaUrl} />
                      )}
                      {msg.mediaUrl && msg.type === 'image' && (
                        <img src={msg.mediaUrl} alt="Media" className="rounded-lg max-w-[200px] mt-2" />
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-[10px] text-white/30">
                        {new Date(msg.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {msg.direction === 'outbound' && (
                        msg.isRead ? <CheckCheck className="w-3 h-3 text-[#00f0ff]" /> : <Check className="w-3 h-3 text-white/30" />
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-white/5">
              <div className="flex items-center gap-3">
                <button className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all">
                  <Paperclip className="w-5 h-5" />
                </button>
                <button onClick={() => setShowAiOptions(!showAiOptions)}
                  className="w-10 h-10 rounded-xl bg-white/5 hover:bg-[#00f0ff]/20 flex items-center justify-center text-white/40 hover:text-[#00f0ff] transition-all">
                  <Bot className="w-5 h-5" />
                </button>
                <input type="text" value={newMessage} onChange={e => setNewMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder="Digite uma mensagem..."
                  className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:border-[#00f0ff] focus:outline-none" />
                <button onClick={() => setIsRecording(!isRecording)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    isRecording ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-white/5 text-white/40 hover:text-white'
                  }`}>
                  <Mic className="w-5 h-5" />
                </button>
                <button onClick={sendMessage} disabled={!newMessage.trim()}
                  className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-[#050510] disabled:opacity-50 transition-all hover:shadow-[0_0_20px_rgba(0,240,255,0.4)]">
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <AnimatePresence>
                {showAiOptions && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    className="mt-3 flex gap-2 flex-wrap">
                    {['Gerar resposta com IA', 'Resumir conversa', 'Analisar sentimento', 'Criar agendamento'].map((opt, i) => (
                      <button key={i} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white/60 hover:text-[#00f0ff] hover:border-[#00f0ff]/30 transition-all">{opt}</button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                <Send className="w-10 h-10 text-white/20" />
              </div>
              <p className="text-white/30 text-lg">Selecione uma conversa</p>
              <p className="text-white/20 text-sm mt-1">ou inicie uma nova</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
