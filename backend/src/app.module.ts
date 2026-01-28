import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ConfigModule } from '@nestjs/config'
import { ConfigService } from './common/config/config.service'
import { RedisModule } from './common/redis/redis.module'
import { AuthModule } from './auth/auth.module'
import { UsersModule } from './users/users.module'
import { MembershipModule } from './membership/membership.module'
import { DropsModule } from './drops/drops.module'
import { PaymentsModule } from './payments/payments.module'
import { OrdersModule } from './orders/orders.module'
import { ShippingModule } from './shipping/shipping.module'
import { NotificationsModule } from './notifications/notifications.module'
import { ReferralsModule } from './referrals/referrals.module'
import { AdminModule } from './admin/admin.module'
import { StorageModule } from './storage/storage.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        uri: cfg.mongoUri,
        dbName: cfg.mongoDbName,
      }),
    }),
    RedisModule,
    AuthModule,
    UsersModule,
    MembershipModule,
    DropsModule,
    PaymentsModule,
    OrdersModule,
    ShippingModule,
    NotificationsModule,
    ReferralsModule,
    AdminModule,
    StorageModule,
  ],
})
export class AppModule {}

