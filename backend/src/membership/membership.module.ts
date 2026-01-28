import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { Membership, MembershipSchema } from './schemas/membership.schema'
import { MembershipService } from './membership.service'
import { MembershipController } from './membership.controller'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Membership.name, schema: MembershipSchema }]),
  ],
  providers: [MembershipService],
  controllers: [MembershipController],
  exports: [MembershipService],
})
export class MembershipModule {}

