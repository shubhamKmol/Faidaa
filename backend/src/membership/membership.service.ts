import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { Membership, PlanId } from './schemas/membership.schema'

@Injectable()
export class MembershipService {
  constructor(
    @InjectModel(Membership.name)
    private readonly membershipModel: Model<Membership>,
  ) {}

  async getForUser(userId: string) {
    return this.membershipModel
      .findOne({ userId: new Types.ObjectId(userId), active: true })
      .lean()
      .exec()
  }

  async activateForUser(userId: string, plan: PlanId) {
    const now = new Date()
    const renewal = new Date(now.getTime() + 30 * 24 * 3600 * 1000)
    await this.membershipModel.updateMany(
      { userId: new Types.ObjectId(userId), active: true },
      { $set: { active: false } },
    )
    const doc = await this.membershipModel.create({
      userId: new Types.ObjectId(userId),
      plan,
      memberSince: now,
      renewalDate: renewal,
      active: true,
    })
    return doc.toObject()
  }
}

