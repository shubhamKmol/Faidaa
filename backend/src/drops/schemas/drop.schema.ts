import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document } from 'mongoose'

@Schema({ timestamps: true })
export class Drop extends Document {
  @Prop({ required: true })
  name!: string

  @Prop({ required: true })
  basePrice!: number

  @Prop({ required: true })
  dropPrice!: number

  @Prop({ required: true })
  totalInventory!: number

  @Prop({ default: 0 })
  allocated!: number

  @Prop({ default: false })
  queueEnabled!: boolean

  @Prop({ default: true })
  active!: boolean

  @Prop({ type: Date })
  startsAt!: Date

  @Prop({ type: Date })
  endsAt!: Date
}

export const DropSchema = SchemaFactory.createForClass(Drop)

