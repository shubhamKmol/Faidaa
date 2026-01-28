import { Injectable, BadRequestException } from '@nestjs/common'
import { RedisService } from '@/common/redis/redis.service'

type TicketStatus = 'WAITING' | 'ADMITTED' | 'ALLOCATED' | 'SOLD_OUT' | 'BLOCKED' | 'EXPIRED'

@Injectable()
export class DropQueueService {
  constructor(private readonly redis: RedisService) {}

  private queueKey(dropId: string) {
    return `drop:${dropId}:queue`
  }
  private ticketKey(ticketId: string) {
    return `drop:ticket:${ticketId}`
  }

  async join(dropId: string, userId: string, deviceFingerprint: string, ip: string) {
    const client = this.redis.getClient()

    const existing = await client.get(`drop:${dropId}:user:${userId}:ticket`)
    if (existing) {
      return {
        ticketId: existing,
        status: 'WAITING' as TicketStatus,
        pollAfterMs: 3000,
      }
    }

    const ticketId = crypto.randomUUID()
    const now = Date.now()

    const ticketData = {
      dropId,
      userId,
      deviceFingerprint,
      ip,
      status: 'WAITING' as TicketStatus,
      createdAt: now,
    }

    const multi = client.multi()
    multi.zadd(this.queueKey(dropId), now, ticketId)
    multi.set(this.ticketKey(ticketId), JSON.stringify(ticketData))
    multi.set(`drop:${dropId}:user:${userId}:ticket`, ticketId, 'EX', 600)
    await multi.exec()

    return { ticketId, status: 'WAITING' as TicketStatus, pollAfterMs: 3000 }
  }

  async getStatus(ticketId: string) {
    const client = this.redis.getClient()
    const raw = await client.get(this.ticketKey(ticketId))
    if (!raw) return { status: 'EXPIRED' as TicketStatus }
    const ticket = JSON.parse(raw)
    return {
      status: ticket.status as TicketStatus,
      reservationId: ticket.reservationId,
      reservationExpiresAt: ticket.reservationExpiresAt,
    }
  }

  async updateTicket(ticketId: string, patch: Partial<any>) {
    const client = this.redis.getClient()
    const raw = await client.get(this.ticketKey(ticketId))
    if (!raw) throw new BadRequestException('ticket not found')
    const ticket = { ...JSON.parse(raw), ...patch }
    await client.set(this.ticketKey(ticketId), JSON.stringify(ticket))
  }

  async popBatchForDrop(dropId: string, limit: number) {
    const client = this.redis.getClient()
    const key = this.queueKey(dropId)
    const ids = await client.zrange(key, 0, limit - 1)
    if (!ids.length) return []
    await client.zrem(key, ...ids)
    return ids
  }
}

import crypto from 'crypto'

