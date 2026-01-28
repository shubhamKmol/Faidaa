import { Injectable } from '@nestjs/common'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { ConfigService } from '@/common/config/config.service'
import crypto from 'crypto'

@Injectable()
export class StorageService {
  private readonly client: SupabaseClient

  constructor(private readonly cfg: ConfigService) {
    this.client = createClient(cfg.supabaseUrl, cfg.supabaseServiceKey)
  }

  async uploadInvoice(orderId: string, buffer: Buffer) {
    const path = `invoices/${orderId}/${crypto.randomUUID()}.pdf`
    const { error } = await this.client.storage
      .from('faidaa-docs')
      .upload(path, buffer, { contentType: 'application/pdf' })
    if (error) throw error
    return path
  }

  async getSignedUrl(path: string, expiresIn = 3600) {
    const { data, error } = await this.client.storage
      .from('faidaa-docs')
      .createSignedUrl(path, expiresIn)
    if (error) throw error
    return data.signedUrl
  }
}

