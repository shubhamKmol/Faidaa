import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Drop } from './schemas/drop.schema'

@Injectable()
export class DropsService {
  constructor(@InjectModel(Drop.name) private readonly dropModel: Model<Drop>) {}

  async listActive() {
    return this.dropModel.find({ active: true }).lean().exec()
  }

  async getById(id: string) {
    const drop = await this.dropModel.findById(id).lean().exec()
    if (!drop) throw new NotFoundException('Drop not found')
    return drop
  }
}

