import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common'
import { OrdersService } from './orders.service'
import { ShippingService } from '@/shipping/shipping.service'
import { FirebaseAuthGuard } from '@/common/guards/firebase-auth.guard'
import { Request } from 'express'
import { UserContext } from '@/common/types/user-context.type'

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly shipping: ShippingService,
  ) {}

  @UseGuards(FirebaseAuthGuard)
  @Get()
  async list(@Req() req: Request & { user: UserContext }) {
    return this.orders.getForUser(req.user.userId)
  }

  @UseGuards(FirebaseAuthGuard)
  @Get(':orderId')
  async get(
    @Param('orderId') orderId: string,
    @Req() req: Request & { user: UserContext },
  ) {
    return this.orders.getById(orderId, req.user.userId)
  }

  @UseGuards(FirebaseAuthGuard)
  @Get(':orderId/track')
  async track(
    @Param('orderId') orderId: string,
    @Req() req: Request & { user: UserContext },
  ) {
    // ensure user owns the order, then fetch tracking
    await this.orders.ensureOwned(orderId, req.user.userId)
    return this.shipping.getTracking(orderId)
  }
}

