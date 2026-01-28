import { Body, Controller, Post } from '@nestjs/common'
import { AuthService } from './auth.service'
import { WhatsappStartDto } from './dto/whatsapp-start.dto'
import { WhatsappVerifyDto } from './dto/whatsapp-verify.dto'

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('whatsapp/start')
  async start(@Body() dto: WhatsappStartDto) {
    return this.auth.startWhatsappOtp(dto.phone)
  }

  @Post('whatsapp/verify')
  async verify(@Body() dto: WhatsappVerifyDto) {
    return this.auth.verifyWhatsappOtp(dto.otpSessionId, dto.code)
  }
}

