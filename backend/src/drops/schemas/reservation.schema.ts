import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

@Schema({ timestamps: true })
export class Reservation extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Drop', required: true })
  dropId!: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId

  @Prop({ required: true })
  status!: 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED'

  @Prop({ type: Date, required: true })
  expiresAt!: Date

  @Prop()
  checkoutToken!: string
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation)

