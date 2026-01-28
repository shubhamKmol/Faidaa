import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { User } from './schemas/user.schema'

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<User>) {}

  async upsertByPhone(phone: string) {
    const user = await this.userModel
      .findOneAndUpdate({ phone }, { $setOnInsert: { phone } }, { upsert: true, new: true })
      .lean()
      .exec()
    return { id: user._id.toString(), email: user.email, phone: user.phone }
  }
}

