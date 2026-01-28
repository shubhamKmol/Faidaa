import { Injectable, OnModuleDestroy } from '@nestjs/common'
import Redis from 'ioredis'
import { ConfigService } from '../config/config.service'

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly client: Redis

  constructor(cfg: ConfigService) {
    this.client = new Redis(cfg.redisUrl)
  }

  getClient() {
    return this.client
  }

  async onModuleDestroy() {
    await this.client.quit()
  }
}

