import { Body, Controller, Param, Post, Req, UseGuards } from '@nestjs/common'
import { PaymentsService } from './payments.service'
import { FirebaseAuthGuard } from '@/common/guards/firebase-auth.guard'
import { Request } from 'express'
import { UserContext } from '@/common/types/user-context.type'

@Controller()
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @UseGuards(FirebaseAuthGuard)
  @Post('checkout/:dropId/start')
  async startCheckout(
    @Param('dropId') dropId: string,
    @Body() body: { reservationId: string; checkoutToken: string },
    @Req() req: Request & { user: UserContext },
  ) {
    return this.payments.startCheckout(dropId, body, req.user)
  }

  @UseGuards(FirebaseAuthGuard)
  @Post('checkout/:dropId/pay')
  async pay(
    @Param('dropId') dropId: string,
    @Body() body: { reservationId: string },
  ) {
    return this.payments.createRazorpayOrder(dropId, body.reservationId)
  }

  @Post('webhooks/razorpay')
  async webhook(@Req() req: Request) {
    return this.payments.handleRazorpayWebhook(req)
  }
}

