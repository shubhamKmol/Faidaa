import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common'
import { MembershipService } from './membership.service'
import { FirebaseAuthGuard } from '@/common/guards/firebase-auth.guard'
import { Request } from 'express'
import { UserContext } from '@/common/types/user-context.type'

@Controller('membership')
export class MembershipController {
  constructor(private readonly membership: MembershipService) {}

  @UseGuards(FirebaseAuthGuard)
  @Get('me')
  async myMembership(@Req() req: Request & { user: UserContext }) {
    return this.membership.getForUser(req.user.userId)
  }

  @UseGuards(FirebaseAuthGuard)
  @Post('activate')
  async activate(
    @Req() req: Request & { user: UserContext },
    @Body() body: { plan: 'EARLY' | 'PRO' },
  ) {
    return this.membership.activateForUser(req.user.userId, body.plan)
  }
}

