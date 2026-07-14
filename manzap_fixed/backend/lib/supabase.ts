import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY!;

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
  },
});

// Tipos do banco de dados
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          avatar_url?: string;
          plan: 'free' | 'basic' | 'pro' | 'enterprise';
          plan_expires_at?: string;
          krypt_ci?: string;
          krypt_cs?: string;
          mercado_pago_key?: string;
          abacatepay_key?: string;
          created_at: string;
          updated_at: string;
        };
      };
      whatsapp_sessions: {
        Row: {
          id: string;
          user_id: string;
          phone_number: string;
          status: 'connecting' | 'connected' | 'disconnected' | 'error';
          connection_method: 'qr' | 'pairing_code' | 'phone_number';
          pairing_code?: string;
          qr_code?: string;
          session_data?: any;
          last_activity: string;
          created_at: string;
        };
      };
      contacts: {
        Row: {
          id: string;
          user_id: string;
          phone: string;
          name: string;
          email?: string;
          tags: string[];
          notes?: string;
          avatar?: string;
          status: 'lead' | 'customer' | 'vip' | 'inactive';
          funnel_stage: string;
          last_message_at?: string;
          created_at: string;
        };
      };
      messages: {
        Row: {
          id: string;
          user_id: string;
          contact_id: string;
          session_id: string;
          direction: 'inbound' | 'outbound';
          type: 'text' | 'audio' | 'image' | 'video' | 'document' | 'location' | 'call' | 'status';
          content: string;
          media_url?: string;
          media_type?: string;
          duration?: number;
          is_read: boolean;
          is_ai_generated: boolean;
          ai_model?: string;
          metadata?: any;
          created_at: string;
        };
      };
      conversations: {
        Row: {
          id: string;
          user_id: string;
          contact_id: string;
          session_id: string;
          status: 'active' | 'archived' | 'spam';
          assigned_to?: string;
          priority: 'low' | 'medium' | 'high' | 'urgent';
          tags: string[];
          last_message?: string;
          unread_count: number;
          created_at: string;
          updated_at: string;
        };
      };
      payments: {
        Row: {
          id: string;
          user_id: string;
          gateway: 'krypt' | 'mercado_pago' | 'abacatepay' | 'pixgo';
          type: 'pix' | 'crypto' | 'credit_card';
          amount: number;
          currency: string;
          status: 'pending' | 'paid' | 'failed' | 'refunded';
          external_id?: string;
          description: string;
          metadata?: any;
          paid_at?: string;
          created_at: string;
        };
      };
      stores: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          slug: string;
          type: 'bio' | 'menu' | 'store';
          theme: string;
          config: any;
          is_active: boolean;
          custom_domain?: string;
          created_at: string;
          updated_at: string;
        };
      };
      store_products: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          description?: string;
          price: number;
          compare_price?: number;
          image_url?: string;
          category?: string;
          stock: number;
          is_active: boolean;
          created_at: string;
        };
      };
      store_orders: {
        Row: {
          id: string;
          store_id: string;
          contact_id: string;
          items: any[];
          total: number;
          status: 'pending' | 'paid' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';
          payment_id?: string;
          shipping_address?: any;
          created_at: string;
          updated_at: string;
        };
      };
      ai_agents: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          model: 'gpt-4o' | 'claude-3' | 'groq-llama' | 'openrouter';
          system_prompt: string;
          temperature: number;
          max_tokens: number;
          is_active: boolean;
          auto_reply: boolean;
          welcome_message?: string;
          fallback_message?: string;
          knowledge_base?: string[];
          created_at: string;
          updated_at: string;
        };
      };
      call_logs: {
        Row: {
          id: string;
          user_id: string;
          contact_id: string;
          session_id: string;
          call_type: 'voice' | 'video';
          direction: 'inbound' | 'outbound';
          status: 'initiated' | 'connected' | 'ended' | 'missed' | 'rejected';
          duration?: number;
          recording_url?: string;
          transcript?: string;
          call_link?: string;
          created_at: string;
          ended_at?: string;
        };
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan: 'basic' | 'pro' | 'enterprise';
          price: number;
          billing_cycle: 'monthly' | 'yearly';
          status: 'active' | 'cancelled' | 'expired';
          payment_method: string;
          next_billing_date: string;
          created_at: string;
          updated_at: string;
        };
      };
    };
  };
}
