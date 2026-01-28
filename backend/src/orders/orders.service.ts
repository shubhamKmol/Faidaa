import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { Order } from './schemas/order.schema'

@Injectable()
export class OrdersService {
  constructor(@InjectModel(Order.name) private readonly orderModel: Model<Order>) {}

  async getForUser(userId: string) {
    return this.orderModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .lean()
      .exec()
  }

  async getById(orderId: string, userId: string) {
    return this.orderModel
      .findOne({ _id: new Types.ObjectId(orderId), userId: new Types.ObjectId(userId) })
      .lean()
      .exec()
  }

  async ensureOwned(orderId: string, userId: string) {
    const exists = await this.orderModel.exists({
      _id: new Types.ObjectId(orderId),
      userId: new Types.ObjectId(userId),
    })
    if (!exists) {
      throw new Error('Order not found')
    }
  }
}

