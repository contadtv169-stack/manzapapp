import OpenAI from 'openai';
import Groq from 'groq-sdk';
import Anthropic from '@anthropic-ai/sdk';
import { ElevenLabsClient } from 'elevenlabs';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

// Clientes de IA
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const elevenlabs = new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY });

export type AIModel = 'gpt-4o' | 'gpt-4o-mini' | 'claude-3-opus' | 'claude-3-sonnet' | 'groq-llama3-70b' | 'groq-mixtral' | 'openrouter-auto';

export interface AIResponse {
  text: string;
  model: string;
  tokens_used?: number;
  duration?: number;
}

export interface TTSOptions {
  text: string;
  voiceId?: string;
  model?: string;
  language?: string;
}

/**
 * Serviço de IA - Manzap
 * Integra Groq, OpenRouter, OpenAI, Claude e ElevenLabs
 */
export class AIService {

  /**
   * Gera resposta de texto usando o modelo especificado
   */
  async generateText(prompt: string, model: AIModel = 'gpt-4o', systemPrompt?: string): Promise<AIResponse> {
    const startTime = Date.now();

    try {
      switch (model) {
        case 'gpt-4o':
        case 'gpt-4o-mini':
          return await this.callOpenAI(prompt, model, systemPrompt);

        case 'claude-3-opus':
        case 'claude-3-sonnet':
          return await this.callClaude(prompt, model, systemPrompt);

        case 'groq-llama3-70b':
        case 'groq-mixtral':
          return await this.callGroq(prompt, model, systemPrompt);

        case 'openrouter-auto':
          return await this.callOpenRouter(prompt, systemPrompt);

        default:
          return await this.callOpenAI(prompt, 'gpt-4o', systemPrompt);
      }
    } catch (error) {
      console.error(`Erro na IA (${model}):`, error);
      // Fallback para OpenAI
      return await this.callOpenAI(prompt, 'gpt-4o-mini', systemPrompt);
    }
  }

  private async callOpenAI(prompt: string, model: string, systemPrompt?: string): Promise<AIResponse> {
    const response = await openai.chat.completions.create({
      model: model === 'gpt-4o-mini' ? 'gpt-4o-mini' : 'gpt-4o',
      messages: [
        ...(systemPrompt ? [{ role: 'system' as const, content: systemPrompt }] : []),
        { role: 'user' as const, content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    return {
      text: response.choices[0]?.message?.content || '',
      model: response.model,
      tokens_used: response.usage?.total_tokens,
    };
  }

  private async callClaude(prompt: string, model: string, systemPrompt?: string): Promise<AIResponse> {
    const response = await anthropic.messages.create({
      model: model === 'claude-3-opus' ? 'claude-3-opus-20240229' : 'claude-3-sonnet-20240229',
      max_tokens: 2000,
      system: systemPrompt || 'Você é um assistente útil do Manzap, um sistema de WhatsApp Call Center e CRM.',
      messages: [{ role: 'user', content: prompt }],
    });

    const content = response.content[0];
    return {
      text: content.type === 'text' ? content.text : '',
      model: response.model,
      tokens_used: response.usage?.input_tokens + response.usage?.output_tokens,
    };
  }

  private async callGroq(prompt: string, model: string, systemPrompt?: string): Promise<AIResponse> {
    const groqModel = model === 'groq-mixtral' ? 'mixtral-8x7b-32768' : 'llama3-70b-8192';

    const response = await groq.chat.completions.create({
      model: groqModel,
      messages: [
        ...(systemPrompt ? [{ role: 'system' as const, content: systemPrompt }] : []),
        { role: 'user' as const, content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    return {
      text: response.choices[0]?.message?.content || '',
      model: groqModel,
      tokens_used: response.usage?.total_tokens,
    };
  }

  private async callOpenRouter(prompt: string, systemPrompt?: string): Promise<AIResponse> {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openrouter/auto',
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'HTTP-Referer': process.env.APP_URL || 'https://manzap.netlify.app',
          'X-Title': 'Manzap',
        },
      }
    );

    return {
      text: response.data.choices[0]?.message?.content || '',
      model: response.data.model,
      tokens_used: response.data.usage?.total_tokens,
    };
  }

  /**
   * Text-to-Speech com ElevenLabs
   */
  async textToSpeech(options: TTSOptions): Promise<Buffer> {
    const audioStream = await elevenlabs.generate({
      voice: options.voiceId || 'Rachel',
      text: options.text,
      model_id: options.model || 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
      },
    });

    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.from(chunk));
    }

    return Buffer.concat(chunks);
  }

  /**
   * Gera resposta de chatbot para WhatsApp
   */
  async generateChatbotResponse(
    message: string,
    context: { contactName: string; history: string[]; agentConfig: any }
  ): Promise<{ text: string; audioUrl?: string }> {
    const { contactName, history, agentConfig } = context;

    const systemPrompt = agentConfig?.system_prompt || `Você é um assistente virtual do Manzap. Seja amigável, profissional e responda em português do Brasil. O nome do cliente é ${contactName}.`;

    const historyContext = history.slice(-10).map((h, i) => 
      i % 2 === 0 ? `Cliente: ${h}` : `Assistente: ${h}`
    ).join('\n');

    const prompt = `Histórico da conversa:\n${historyContext}\n\nMensagem atual do cliente: ${message}\n\nResponda de forma natural e útil.`;

    const response = await this.generateText(prompt, agentConfig?.model || 'gpt-4o', systemPrompt);

    // Se o agente tem TTS ativado, gera áudio
    let audioUrl: string | undefined;
    if (agentConfig?.use_tts) {
      try {
        const audioBuffer = await this.textToSpeech({
          text: response.text,
          voiceId: agentConfig.voice_id || 'Rachel',
        });
        // Upload do áudio para Supabase Storage
        const { data, error } = await supabase.storage
          .from('audio-messages')
          .upload(`tts/${Date.now()}.mp3`, audioBuffer, { contentType: 'audio/mpeg' });

        if (!error && data) {
          const { data: urlData } = supabase.storage.from('audio-messages').getPublicUrl(data.path);
          audioUrl = urlData.publicUrl;
        }
      } catch (e) {
        console.error('Erro ao gerar TTS:', e);
      }
    }

    return { text: response.text, audioUrl };
  }

  /**
   * Análise de sentimento da mensagem
   */
  async analyzeSentiment(text: string): Promise<{ sentiment: 'positive' | 'neutral' | 'negative'; score: number }> {
    const prompt = `Analise o sentimento do seguinte texto e responda APENAS com um JSON no formato: {"sentiment": "positive|neutral|negative", "score": 0.0-1.0}\n\nTexto: "${text}"`;

    try {
      const response = await this.generateText(prompt, 'gpt-4o-mini');
      const result = JSON.parse(response.text);
      return result;
    } catch {
      return { sentiment: 'neutral', score: 0.5 };
    }
  }

  /**
   * Resumo automático de conversa
   */
  async summarizeConversation(messages: string[]): Promise<string> {
    const prompt = `Resuma a seguinte conversa em 2-3 frases, destacando os pontos principais e próximos passos:\n\n${messages.join('\n')}`;
    const response = await this.generateText(prompt, 'gpt-4o-mini');
    return response.text;
  }

  /**
   * Classificação de intenção
   */
  async classifyIntent(message: string): Promise<string> {
    const prompt = `Classifique a intenção da mensagem em uma dessas categorias: [venda, suporte, reclamacao, duvida, agendamento, pagamento, outro]. Responda apenas com a categoria.\n\nMensagem: "${message}"`;
    const response = await this.generateText(prompt, 'groq-llama3-70b');
    return response.text.trim().toLowerCase();
  }
}

export const aiService = new AIService();

// Import supabase para TTS upload
import { supabase } from './supabase.js';
