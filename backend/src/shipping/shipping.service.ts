import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import axios from 'axios'
import { ConfigService } from '@/common/config/config.service'
import { Order } from '@/orders/schemas/order.schema'

@Injectable()
export class ShippingService {
  constructor(
    private readonly cfg: ConfigService,
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
  ) {}

  private get baseUrl() {
    return process.env.SHIPROCKET_BASE_URL || 'https://apiv2.shiprocket.in/v1/external'
  }

  // In real implementation you would obtain and cache auth token from Shiprocket
  private async getToken() {
    return process.env.SHIPROCKET_TOKEN
  }

  async createShipmentForOrder(orderId: string) {
    const order = await this.orderModel.findById(orderId)
    if (!order) {
      throw new Error('Order not found')
    }

    const token = await this.getToken()
    // TODO: call Shiprocket create order API here. For now we stub a tracking id.
    const fakeAwb = `AWB-${orderId}`
    const trackingUrl = `${this.baseUrl}/courier/track?awb=${fakeAwb}`

    order.shiprocketOrderId = fakeAwb
    await order.save()

    return { awb: fakeAwb, trackingUrl }
  }

  async getTracking(orderId: string) {
    const order = await this.orderModel.findById(orderId)
    if (!order) {
      throw new Error('Order not found')
    }

    const awb = order.shiprocketOrderId
    if (!awb) {
      return { status: 'PENDING', events: [] }
    }

    const token = await this.getToken()
    // TODO: call Shiprocket tracking API. For now we return a stub.
    return {
      status: 'In Transit',
      awb,
      trackingUrl: `${this.baseUrl}/courier/track?awb=${awb}`,
      events: [],
    }
  }
}

