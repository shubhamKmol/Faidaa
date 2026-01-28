import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common'
import { RedisService } from '@/common/redis/redis.service'
import crypto from 'crypto'
import { WhatsappProvider } from './whatsapp/whatsapp.provider'
import { ConfigService } from '@/common/config/config.service'
import { getFirebaseAdmin } from './firebase-admin.provider'
import { UsersService } from '@/users/users.service'

type OtpSession = {
  phone: string
  hash: string
  attempts: number
  maxAttempts: number
}

@Injectable()
export class AuthService {
  private readonly OTP_TTL_SECONDS = 300
  private readonly RESEND_COOLDOWN = 45
  private readonly MAX_ATTEMPTS = 5

  constructor(
    private readonly redis: RedisService,
    private readonly whatsapp: WhatsappProvider,
    private readonly cfg: ConfigService,
    private readonly users: UsersService,
  ) {}

  private otpKey(sessionId: string) {
    return `otp:session:${sessionId}`
  }

  private phoneRateKey(phone: string) {
    return `otp:rate:${phone}`
  }

  private hashCode(code: string) {
    return crypto.createHash('sha256').update(code).digest('hex')
  }

  private async checkPhoneRateLimit(phone: string) {
    const client = this.redis.getClient()
    const key = this.phoneRateKey(phone)
    const res = await client.multi().incr(key).expire(key, 3600).exec()
    const count = Number(res?.[0][1] ?? 0)
    if (count > 10) {
      throw new BadRequestException('Too many OTP requests. Try later.')
    }
  }

  async startWhatsappOtp(phone: string) {
    await this.checkPhoneRateLimit(phone)

    const client = this.redis.getClient()
    const sessionId = crypto.randomUUID()
    const code = (Math.floor(100000 + Math.random() * 900000)).toString()
    const hash = this.hashCode(code)

    const session: OtpSession = {
      phone,
      hash,
      attempts: 0,
      maxAttempts: this.MAX_ATTEMPTS,
    }

    await client.set(this.otpKey(sessionId), JSON.stringify(session), 'EX', this.OTP_TTL_SECONDS)
    await this.whatsapp.sendOtp(phone, code)

    const resendAvailableAt = Date.now() + this.RESEND_COOLDOWN * 1000
    return { otpSessionId: sessionId, resendAvailableAt }
  }

  async verifyWhatsappOtp(otpSessionId: string, code: string) {
    const client = this.redis.getClient()
    const raw = await client.get(this.otpKey(otpSessionId))
    if (!raw) throw new UnauthorizedException('OTP expired or invalid')

    const session: OtpSession = JSON.parse(raw)
    if (session.attempts >= session.maxAttempts) {
      await client.del(this.otpKey(otpSessionId))
      throw new UnauthorizedException('Too many attempts')
    }

    const hashed = this.hashCode(code)
    if (hashed !== session.hash) {
      session.attempts += 1
      await client.set(this.otpKey(otpSessionId), JSON.stringify(session), 'EX', this.OTP_TTL_SECONDS)
      throw new UnauthorizedException('Invalid code')
    }

    await client.del(this.otpKey(otpSessionId))

    const user = await this.users.upsertByPhone(session.phone)

    const admin = getFirebaseAdmin(this.cfg)
    const firebaseUid = `wa_${user.id}`
    const customToken = await admin.auth().createCustomToken(firebaseUid, {
      phone: session.phone,
      authProvider: 'whatsapp',
    })

    return { token: customToken, user }
  }
}

