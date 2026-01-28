import { Injectable } from '@nestjs/common'
import axios from 'axios'
import { ConfigService } from '@/common/config/config.service'
import { WhatsappProvider } from './whatsapp.provider'

@Injectable()
export class MetaWhatsappProvider implements WhatsappProvider {
  constructor(private readonly cfg: ConfigService) {}

  async sendOtp(phone: string, code: string): Promise<void> {
    const token = this.cfg.whatsappToken
    const phoneId = this.cfg.whatsappPhoneId

    await axios.post(
      `https://graph.facebook.com/v17.0/${phoneId}/messages`,
      {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'template',
        template: {
          name: 'faidaa_otp',
          language: { code: 'en_US' },
          components: [
            {
              type: 'body',
              parameters: [{ type: 'text', text: code }],
            },
          ],
        },
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    )
  }
}

