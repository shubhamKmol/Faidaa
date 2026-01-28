import { Injectable } from '@nestjs/common'
import { ConfigService as NestConfigService } from '@nestjs/config'

@Injectable()
export class ConfigService {
  constructor(private readonly cfg: NestConfigService) {}

  get mongoUri() {
    return this.cfg.getOrThrow<string>('MONGO_URI')
  }

  get mongoDbName() {
    return this.cfg.get<string>('MONGO_DB', 'faidaa')
  }

  get redisUrl() {
    return this.cfg.getOrThrow<string>('REDIS_URL')
  }

  get firebaseServiceAccountJson() {
    return this.cfg.getOrThrow<string>('FIREBASE_SA_JSON')
  }

  get whatsappToken() {
    return this.cfg.getOrThrow<string>('WHATSAPP_TOKEN')
  }

  get whatsappPhoneId() {
    return this.cfg.getOrThrow<string>('WHATSAPP_PHONE_ID')
  }

  get whatsappFromNumber() {
    return this.cfg.getOrThrow<string>('WHATSAPP_FROM_NUMBER')
  }

  get razorpayKeyId() {
    return this.cfg.getOrThrow<string>('RAZORPAY_KEY_ID')
  }

  get razorpayKeySecret() {
    return this.cfg.getOrThrow<string>('RAZORPAY_KEY_SECRET')
  }

  get supabaseUrl() {
    return this.cfg.getOrThrow<string>('SUPABASE_URL')
  }

  get supabaseServiceKey() {
    return this.cfg.getOrThrow<string>('SUPABASE_SERVICE_KEY')
  }
}

