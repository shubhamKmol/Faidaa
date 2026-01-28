import { Module } from '@nestjs/common'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { RedisModule } from '@/common/redis/redis.module'
import { MetaWhatsappProvider } from './whatsapp/whatsapp.meta.provider'
import { ConfigService } from '@/common/config/config.service'
import { UsersModule } from '@/users/users.module'

@Module({
  imports: [RedisModule, UsersModule],
  controllers: [AuthController],
  providers: [AuthService, MetaWhatsappProvider, ConfigService],
  exports: [AuthService],
})
export class AuthModule {}

