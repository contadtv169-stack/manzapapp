'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Phone, PhoneOff, Mic, MicOff, Video, VideoOff,
  Monitor, MessageSquare, Bot, Pause, Play, Volume2
} from 'lucide-react';

interface CallLog {
  id: string;
  contactName: string;
  phone: string;
  callType: 'voice' | 'video';
  direction: 'inbound' | 'outbound';
  status: string;
  duration: number;
  createdAt: string;
}

export default function CallsPage() {
  const [isInCall, setIsInCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'connected' | 'ended'>('idle');
  const [selectedAgent, setSelectedAgent] = useState<string>('gpt-4o');
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [transcript, setTranscript] = useState<string[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const token = typeof window !== 'undefined' ? localStorage.getItem('manzap_token') : '';

  useEffect(() => {
    fetchCallLogs();
  }, []);

  useEffect(() => {
    if (callStatus === 'connected') {
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callStatus]);

  const fetchCallLogs = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/calls`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCallLogs(data.calls || []);
    } catch (e) { console.error(e); }
  };

  const startAiCall = async () => {
    setCallStatus('calling');
    setIsInCall(true);
    setCallDuration(0);
    setTranscript([]);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/calls/start-ai-call`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          contactId: 'contact_123',
          sessionId: 'session_123',
          agentId: selectedAgent,
        }),
      });
      const data = await res.json();

      if (data.welcomeAudio) {
        audioRef.current = new Audio(data.welcomeAudio);
        audioRef.current.play();
      }

      setCallStatus('connected');
      setTranscript(prev => [...prev, `🤖 ${data.agent?.name || 'IA'}: Olá! Sou o assistente virtual do Manzap. Como posso ajudar?`]);
    } catch (e) {
      console.error(e);
      setCallStatus('idle');
      setIsInCall(false);
    }
  };

  const endCall = async () => {
    setCallStatus('ended');
    setIsInCall(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setCallDuration(0);
    fetchCallLogs();
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const agents = [
    { id: 'gpt-4o', name: 'GPT-4o', desc: 'OpenAI - Mais inteligente' },
    { id: 'claude-3', name: 'Claude 3', desc: 'Anthropic - Mais natural' },
    { id: 'groq-llama', name: 'Groq Llama', desc: 'Ultra rápido' },
    { id: 'openrouter', name: 'OpenRouter', desc: 'Multi-modelo' },
  ];

  return (
    <div className="space-y-6">
      {/* Call Interface */}
      {isInCall ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-strong rounded-3xl border border-white/5 overflow-hidden"
        >
          <div className="p-8 text-center">
            {/* AI Avatar */}
            <div className="relative w-32 h-32 mx-auto mb-6">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] animate-pulse opacity-30" />
              <div className="absolute inset-2 rounded-full bg-gradient-to-br from-[#00f0ff] to-[#ff00e5] flex items-center justify-center text-4xl">
                🤖
              </div>
              {callStatus === 'calling' && (
                <div className="absolute -inset-4 rounded-full border-2 border-[#00f0ff]/30 animate-ping" />
              )}
            </div>

            <h3 className="font-orbitron text-2xl font-bold text-white mb-2">
              {callStatus === 'calling' ? 'Chamando IA...' : 'Em chamada com IA'}
            </h3>
            <p className="text-white/40 mb-6">{agents.find(a => a.id === selectedAgent)?.name}</p>

            <div className="font-orbitron text-4xl font-black gradient-text mb-8">
              {formatDuration(callDuration)}
            </div>

            {/* Transcript */}
            <div className="max-w-lg mx-auto mb-8 h-40 overflow-y-auto glass rounded-xl p-4 text-left space-y-2">
              {transcript.map((t, i) => (
                <div key={i} className="text-sm text-white/70">
                  {t}
                </div>
              ))}
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                  isMuted ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              </button>
              <button
                onClick={() => setIsVideoOn(!isVideoOn)}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                  isVideoOn ? 'bg-[#00f0ff]/20 text-[#00f0ff]' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {isVideoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
              </button>
              <button
                onClick={endCall}
                className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center text-white hover:bg-red-600 transition-all hover:shadow-[0_0_30px_rgba(239,68,68,0.4)]"
              >
                <PhoneOff className="w-8 h-8" />
              </button>
            </div>
          </div>
        </motion.div>
      ) : (
        <>
          {/* Start Call Section */}
          <div className="glass-strong rounded-2xl p-6 border border-white/5">
            <h3 className="font-orbitron text-lg font-bold text-white mb-4">Nova Chamada com IA</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {agents.map(agent => (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgent(agent.id)}
                  className={`p-4 rounded-xl border transition-all text-left ${
                    selectedAgent === agent.id
                      ? 'border-[#00f0ff] bg-[#00f0ff]/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <Bot className="w-6 h-6 text-[#00f0ff] mb-2" />
                  <div className="text-sm font-medium text-white">{agent.name}</div>
                  <div className="text-xs text-white/40">{agent.desc}</div>
                </button>
              ))}
            </div>
            <button
              onClick={startAiCall}
              className="btn-primary flex items-center gap-2 mx-auto"
            >
              <Phone className="w-5 h-5" />
              Iniciar Chamada com IA
            </button>
          </div>

          {/* Call History */}
          <div className="glass-strong rounded-2xl border border-white/5 overflow-hidden">
            <div className="p-6 border-b border-white/5">
              <h3 className="font-orbitron text-lg font-bold text-white">Histórico de Chamadas</h3>
            </div>
            <div className="divide-y divide-white/5">
              {callLogs.length === 0 ? (
                <div className="p-8 text-center text-white/30">
                  <Phone className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>Nenhuma chamada registrada</p>
                </div>
              ) : (
                callLogs.map((call, i) => (
                  <motion.div
                    key={call.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      call.direction === 'outbound' ? 'bg-[#00f0ff]/20 text-[#00f0ff]' : 'bg-[#ff00e5]/20 text-[#ff00e5]'
                    }`}>
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-white">{call.contactName}</div>
                      <div className="text-xs text-white/40">{call.phone}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-white/60">{formatDuration(call.duration)}</div>
                      <div className="text-xs text-white/30">{new Date(call.createdAt).toLocaleDateString('pt-BR')}</div>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs ${
                      call.status === 'ended' ? 'bg-green-500/20 text-green-400' :
                      call.status === 'missed' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {call.status === 'ended' ? 'Atendida' : call.status === 'missed' ? 'Perdida' : call.status}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
