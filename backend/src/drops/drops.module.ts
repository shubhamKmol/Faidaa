import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { Drop, DropSchema } from './schemas/drop.schema'
import { Reservation, ReservationSchema } from './schemas/reservation.schema'
import { DropsService } from './drops.service'
import { DropsController } from './drops.controller'
import { DropQueueService } from './queue/drop-queue.service'
import { RedisModule } from '@/common/redis/redis.module'
import { AuthModule } from '@/auth/auth.module'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Drop.name, schema: DropSchema },
      { name: Reservation.name, schema: ReservationSchema },
    ]),
    RedisModule,
    AuthModule,
  ],
  controllers: [DropsController],
  providers: [DropsService, DropQueueService],
  exports: [DropsService, DropQueueService],
})
export class DropsModule {}

