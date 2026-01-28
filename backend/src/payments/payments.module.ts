import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { PaymentsController } from './payments.controller'
import { PaymentsService } from './payments.service'
import { RazorpayClient } from './razorpay.client'
import { Drop, DropSchema } from '@/drops/schemas/drop.schema'
import { Reservation, ReservationSchema } from '@/drops/schemas/reservation.schema'
import { Order, OrderSchema } from '@/orders/schemas/order.schema'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Drop.name, schema: DropSchema },
      { name: Reservation.name, schema: ReservationSchema },
      { name: Order.name, schema: OrderSchema },
    ]),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService, RazorpayClient],
})
export class PaymentsModule {}

