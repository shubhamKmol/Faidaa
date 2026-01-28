import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

@Schema({ timestamps: true })
export class Order extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: 'Drop', required: true })
  dropId!: Types.ObjectId

  @Prop({ required: true })
  status!: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'

  @Prop()
  razorpayOrderId?: string

  @Prop()
  razorpayPaymentId?: string

  @Prop()
  amount?: number

  @Prop()
  currency?: string

  @Prop()
  shiprocketOrderId?: string
}

export const OrderSchema = SchemaFactory.createForClass(Order)

