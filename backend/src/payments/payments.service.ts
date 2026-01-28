import { Injectable, BadRequestException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { RazorpayClient } from './razorpay.client'
import { Drop } from '@/drops/schemas/drop.schema'
import { Reservation } from '@/drops/schemas/reservation.schema'
import { Order } from '@/orders/schemas/order.schema'
import { UserContext } from '@/common/types/user-context.type'

@Injectable()
export class PaymentsService {
  constructor(
    private readonly razorpay: RazorpayClient,
    @InjectModel(Drop.name) private readonly dropModel: Model<Drop>,
    @InjectModel(Reservation.name) private readonly reservationModel: Model<Reservation>,
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
  ) {}

  async startCheckout(
    dropId: string,
    body: { reservationId: string; checkoutToken: string },
    user: UserContext,
  ) {
    const reservation = await this.reservationModel.findOne({
      _id: new Types.ObjectId(body.reservationId),
      userId: new Types.ObjectId(user.userId),
      status: 'PENDING',
    })
    if (!reservation) {
      throw new BadRequestException('Reservation not found or not pending')
    }
    if (reservation.checkoutToken !== body.checkoutToken) {
      throw new BadRequestException('Invalid checkout token')
    }
    if (reservation.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('Reservation expired')
    }

    const drop = await this.dropModel.findById(dropId)
    if (!drop) throw new BadRequestException('Drop not found')

    return {
      drop: {
        id: drop.id,
        name: drop.name,
        price: drop.dropPrice,
      },
      reservation: {
        id: reservation.id,
        expiresAt: reservation.expiresAt,
      },
    }
  }

  async createRazorpayOrder(dropId: string, reservationId: string) {
    const reservation = await this.reservationModel.findById(reservationId)
    if (!reservation || reservation.status !== 'PENDING') {
      throw new BadRequestException('Reservation invalid')
    }
    const drop = await this.dropModel.findById(dropId)
    if (!drop) throw new BadRequestException('Drop not found')

    const amountPaise = Math.round(drop.dropPrice * 100)
    const order = await this.razorpay.createOrder(amountPaise, 'INR', `drop_${drop.id}_${reservation.id}`, {
      dropId: drop.id,
      reservationId: reservation.id,
    })

    reservation.set({ ['razorpayOrderId' as any]: order.id })
    await reservation.save()

    return { razorpayOrderId: order.id, amount: amountPaise, currency: order.currency }
  }

  async handleRazorpayWebhook(req: any) {
    const signature = req.headers['x-razorpay-signature'] as string
    const payload = JSON.stringify(req.body)
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
    if (!webhookSecret || !this.razorpay.verifyWebhookSignature(payload, signature, webhookSecret)) {
      throw new BadRequestException('Invalid webhook signature')
    }

    const event = req.body
    if (event.event === 'payment.captured') {
      const payment = event.payload.payment.entity
      const orderId = payment.order_id as string
      const reservation = await this.reservationModel.findOne({ ['razorpayOrderId' as any]: orderId })
      if (!reservation || reservation.status !== 'PENDING') return { ok: true }

      reservation.status = 'PAID'
      await reservation.save()

      const order = await this.orderModel.create({
        dropId: reservation.dropId,
        userId: reservation.userId,
        status: 'PAID',
        razorpayOrderId: orderId,
        razorpayPaymentId: payment.id,
        amount: payment.amount / 100,
        currency: payment.currency,
      })

      return { ok: true, orderId: order.id }
    }

    return { ok: true }
  }
}

