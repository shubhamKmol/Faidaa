import Razorpay from 'razorpay'
import crypto from 'crypto'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@/common/config/config.service'

@Injectable()
export class RazorpayClient {
  private readonly client: Razorpay
  private readonly secret: string

  constructor(cfg: ConfigService) {
    this.client = new Razorpay({
      key_id: cfg.razorpayKeyId,
      key_secret: cfg.razorpayKeySecret,
    })
    this.secret = cfg.razorpayKeySecret
  }

  async createOrder(amountInPaise: number, currency: string, receipt: string, notes?: any) {
    return this.client.orders.create({
      amount: amountInPaise,
      currency,
      receipt,
      notes,
    })
  }

  verifyWebhookSignature(payload: string, signature: string, webhookSecret: string) {
    const expected = crypto.createHmac('sha256', webhookSecret).update(payload).digest('hex')
    return expected === signature
  }
}

