import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

export type PaymentGateway = 'krypt' | 'mercado_pago' | 'abacatepay' | 'pixgo';
export type PaymentType = 'pix' | 'crypto' | 'credit_card';

export interface CreatePaymentRequest {
  amount: number;
  description: string;
  payerName?: string;
  payerDocument?: string;
  payerEmail?: string;
  type: PaymentType;
  network?: string; // Para crypto (TRC20, ERC20, etc)
  wallet?: string;
  metadata?: any;
}

export interface PaymentResponse {
  id: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount: number;
  qrCode?: string;
  qrCodeBase64?: string;
  copyPasteKey?: string;
  paymentUrl?: string;
  cryptoAddress?: string;
  expiresAt?: string;
  externalId?: string;
}

export interface CashoutRequest {
  amount: number;
  withdrawalMethod: 'CRYPTO' | 'PIX' | 'BANK_TRANSFER';
  wallet?: string;
  pixKey?: string;
  description?: string;
}

/**
 * Serviço de Pagamentos - Manzap
 * Integra Krypt Gateway, Mercado Pago, AbacatePay e PixGo
 */
export class PaymentService {
  private kryptBaseUrl = process.env.KRYPT_SASS_URL || 'https://kryptgateway.netlify.app/api/gateway';
  private kryptCI = process.env.KRYPT_SASS_CI || '';
  private kryptCS = process.env.KRYPT_SASS_CS || '';

  /**
   * Cria pagamento PIX via Krypt Gateway
   */
  async createPixKrypt(request: CreatePaymentRequest, customCI?: string, customCS?: string): Promise<PaymentResponse> {
    const ci = customCI || this.kryptCI;
    const cs = customCS || this.kryptCS;

    const response = await axios.post(
      `${this.kryptBaseUrl}/pix-create`,
      {
        amount: request.amount,
        payerName: request.payerName || 'Cliente Manzap',
        payerDocument: request.payerDocument || '12345678909',
        description: request.description,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'ci': ci,
          'cs': cs,
        },
      }
    );

    return {
      id: response.data.id || `pix_${Date.now()}`,
      status: 'pending',
      amount: request.amount,
      qrCode: response.data.qrCode,
      qrCodeBase64: response.data.qrCodeBase64,
      copyPasteKey: response.data.copyPasteKey,
      paymentUrl: response.data.paymentUrl,
      expiresAt: response.data.expiresAt,
      externalId: response.data.transactionId,
    };
  }

  /**
   * Cria pagamento Crypto via Krypt Gateway
   */
  async createCryptoKrypt(request: CreatePaymentRequest, customCI?: string, customCS?: string): Promise<PaymentResponse> {
    const ci = customCI || this.kryptCI;
    const cs = customCS || this.kryptCS;

    const response = await axios.post(
      `${this.kryptBaseUrl}/crypto-create`,
      {
        amount: request.amount,
        network: request.network || 'TRC20',
        description: request.description,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'ci': ci,
          'cs': cs,
        },
      }
    );

    return {
      id: response.data.id || `crypto_${Date.now()}`,
      status: 'pending',
      amount: request.amount,
      cryptoAddress: response.data.address,
      paymentUrl: response.data.paymentUrl,
      expiresAt: response.data.expiresAt,
      externalId: response.data.transactionId,
    };
  }

  /**
   * Saque/Cashout via Krypt
   */
  async cashoutKrypt(request: CashoutRequest, customCI?: string, customCS?: string): Promise<any> {
    const ci = customCI || this.kryptCI;
    const cs = customCS || this.kryptCS;

    const response = await axios.post(
      'https://kryptgateway.netlify.app/api/merchant/cashout',
      {
        withdrawalMethod: request.withdrawalMethod,
        amount: request.amount,
        wallet: request.wallet,
        description: request.description || 'Saque Manzap',
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'ci': ci,
          'cs': cs,
        },
      }
    );

    return response.data;
  }

  /**
   * Cria pagamento via Mercado Pago
   */
  async createMercadoPago(request: CreatePaymentRequest, accessToken: string): Promise<PaymentResponse> {
    const mp = await import('mercadopago');
    const client = new mp.MercadoPagoConfig({ accessToken });
    const payment = new mp.Payment(client);

    const body = {
      transaction_amount: request.amount,
      description: request.description,
      payment_method_id: 'pix',
      payer: {
        email: request.payerEmail || 'cliente@manzap.com',
        first_name: request.payerName?.split(' ')[0] || 'Cliente',
        last_name: request.payerName?.split(' ').slice(1).join(' ') || 'Manzap',
        identification: {
          type: 'CPF',
          number: request.payerDocument || '12345678909',
        },
      },
    };

    const result = await payment.create({ body });

    return {
      id: result.id?.toString() || `mp_${Date.now()}`,
      status: result.status === 'approved' ? 'paid' : 'pending',
      amount: request.amount,
      qrCodeBase64: result.point_of_interaction?.transaction_data?.qr_code_base64,
      copyPasteKey: result.point_of_interaction?.transaction_data?.qr_code,
      paymentUrl: result.point_of_interaction?.transaction_data?.ticket_url,
      externalId: result.id?.toString(),
    };
  }

  /**
   * Cria pagamento via AbacatePay
   */
  async createAbacatePay(request: CreatePaymentRequest, apiKey: string): Promise<PaymentResponse> {
    const response = await axios.post(
      'https://api.abacatepay.com/v1/payments',
      {
        amount: Math.round(request.amount * 100), // centavos
        description: request.description,
        customer: {
          name: request.payerName || 'Cliente',
          email: request.payerEmail || 'cliente@manzap.com',
          tax_id: request.payerDocument,
        },
        metadata: request.metadata,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return {
      id: response.data.id,
      status: response.data.status === 'pending' ? 'pending' : 'paid',
      amount: request.amount,
      paymentUrl: response.data.url,
      qrCode: response.data.qr_code,
      externalId: response.data.id,
    };
  }

  /**
   * Cria pagamento via PixGo
   */
  async createPixGo(request: CreatePaymentRequest, apiKey: string): Promise<PaymentResponse> {
    const response = await axios.post(
      'https://pixgo.org/api/payments',
      {
        amount: request.amount,
        description: request.description,
        payer_name: request.payerName,
        payer_document: request.payerDocument,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return {
      id: response.data.id,
      status: 'pending',
      amount: request.amount,
      qrCodeBase64: response.data.qr_code,
      copyPasteKey: response.data.pix_code,
      paymentUrl: response.data.payment_url,
      externalId: response.data.id,
    };
  }

  /**
   * Verifica status do pagamento
   */
  async checkPaymentStatus(gateway: PaymentGateway, paymentId: string, credentials?: any): Promise<PaymentResponse> {
    switch (gateway) {
      case 'krypt':
        return this.checkKryptStatus(paymentId, credentials);
      case 'mercado_pago':
        return this.checkMercadoPagoStatus(paymentId, credentials?.accessToken);
      default:
        throw new Error(`Gateway ${gateway} não suportado para consulta`);
    }
  }

  private async checkKryptStatus(paymentId: string, credentials?: any): Promise<PaymentResponse> {
    const response = await axios.get(
      `${this.kryptBaseUrl}/status/${paymentId}`,
      {
        headers: {
          'ci': credentials?.ci || this.kryptCI,
          'cs': credentials?.cs || this.kryptCS,
        },
      }
    );

    return {
      id: paymentId,
      status: response.data.status,
      amount: response.data.amount,
      externalId: response.data.transactionId,
    };
  }

  private async checkMercadoPagoStatus(paymentId: string, accessToken?: string): Promise<PaymentResponse> {
    const response = await axios.get(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken || process.env.MERCADO_PAGO_ACCESS_TOKEN}`,
        },
      }
    );

    return {
      id: paymentId,
      status: response.data.status === 'approved' ? 'paid' : response.data.status,
      amount: response.data.transaction_amount,
      externalId: paymentId,
    };
  }
}

export const paymentService = new PaymentService();
