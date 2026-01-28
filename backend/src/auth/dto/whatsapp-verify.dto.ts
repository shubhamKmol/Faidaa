import { IsString, Length } from 'class-validator'

export class WhatsappVerifyDto {
  @IsString()
  otpSessionId!: string

  @IsString()
  @Length(6, 6)
  code!: string
}

