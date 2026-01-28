import { IsPhoneNumber } from 'class-validator'

export class WhatsappStartDto {
  @IsPhoneNumber('IN')
  phone!: string
}

