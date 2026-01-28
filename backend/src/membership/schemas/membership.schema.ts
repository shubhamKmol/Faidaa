import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

export type PlanId = 'EARLY' | 'PRO'

@Schema({ timestamps: true })
export class Membership extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId

  @Prop({ required: true })
  plan!: PlanId

  @Prop({ type: Date })
  memberSince!: Date

  @Prop({ type: Date })
  renewalDate!: Date

  @Prop({ default: true })
  active!: boolean
}

export const MembershipSchema = SchemaFactory.createForClass(Membership)

