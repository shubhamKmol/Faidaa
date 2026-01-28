export interface WhatsappProvider {
  sendOtp(phone: string, code: string): Promise<void>
}

