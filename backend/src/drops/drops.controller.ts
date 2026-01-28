import { Controller, Get, Post, Param, Body, Req, UseGuards } from '@nestjs/common'
import { DropsService } from './drops.service'
import { DropQueueService } from './queue/drop-queue.service'
import { JoinDropDto } from './queue/dtos/join-drop.dto'
import { FirebaseAuthGuard } from '@/common/guards/firebase-auth.guard'
import { Request } from 'express'
import { UserContext } from '@/common/types/user-context.type'

@Controller('drops')
export class DropsController {
  constructor(
    private readonly drops: DropsService,
    private readonly queue: DropQueueService,
  ) {}

  @Get()
  async list() {
    return this.drops.listActive()
  }

  @Get(':dropId')
  async get(@Param('dropId') dropId: string) {
    return this.drops.getById(dropId)
  }

  @UseGuards(FirebaseAuthGuard)
  @Post(':dropId/join')
  async join(
    @Param('dropId') dropId: string,
    @Body() dto: JoinDropDto,
    @Req() req: Request & { user: UserContext },
  ) {
    const userId = req.user.userId
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip
    return this.queue.join(dropId, userId, dto.deviceFingerprint, ip)
  }

  @UseGuards(FirebaseAuthGuard)
  @Get(':dropId/queue/:ticketId')
  async ticketStatus(@Param('ticketId') ticketId: string) {
    return this.queue.getStatus(ticketId)
  }
}

