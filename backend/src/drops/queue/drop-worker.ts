import 'dotenv/config'
import mongoose, { Connection } from 'mongoose'
import Redis from 'ioredis'
import { Drop, DropSchema } from '../schemas/drop.schema'
import { Reservation, ReservationSchema } from '../schemas/reservation.schema'

const MONGO_URI = process.env.MONGO_URI!
const MONGO_DB = process.env.MONGO_DB || 'faidaa'
const REDIS_URL = process.env.REDIS_URL!

const redis = new Redis(REDIS_URL)

async function bootstrap() {
  const conn: Connection = await mongoose.createConnection(MONGO_URI, {
    dbName: MONGO_DB,
  }).asPromise()

  const DropModel = conn.model<Drop>('Drop', DropSchema)
  const ReservationModel = conn.model<Reservation>('Reservation', ReservationSchema)

  console.log('[drop-worker] started')

  async function processQueues() {
    try {
      const dropIds = await redis.smembers('drops:withQueue')
      const now = Date.now()

      for (const dropId of dropIds) {
        const cfgRaw = await redis.get(`drop:${dropId}:queueConfig`)
        const cfg =
          cfgRaw != null
            ? JSON.parse(cfgRaw)
            : { admissionRatePerSec: 50, batchSize: 25, paused: false }

        if (cfg.paused) continue

        const ticketIds = await redis.zrange(
          `drop:${dropId}:queue`,
          0,
          cfg.batchSize - 1,
        )
        if (!ticketIds.length) continue

        await redis.zrem(`drop:${dropId}:queue`, ...ticketIds)

        const drop = await DropModel.findById(dropId)
        if (!drop || !drop.active) continue

        for (const ticketId of ticketIds) {
          const ticketRaw = await redis.get(`drop:ticket:${ticketId}`)
          if (!ticketRaw) continue
          const ticket = JSON.parse(ticketRaw)

          if (drop.allocated >= drop.totalInventory) {
            ticket.status = 'SOLD_OUT'
            await redis.set(`drop:ticket:${ticketId}`, JSON.stringify(ticket))
            continue
          }

          const expiresAt = new Date(now + 10 * 60 * 1000)
          const checkoutToken =
            Math.random().toString(36).slice(2) +
            Math.random().toString(36).slice(2)

          const res = await ReservationModel.create({
            dropId: drop._id,
            userId: ticket.userId,
            status: 'PENDING',
            expiresAt,
            checkoutToken,
          })

          await DropModel.updateOne(
            { _id: drop._id },
            { $inc: { allocated: 1 } },
          )

          ticket.status = 'ALLOCATED'
          ticket.reservationId = res._id.toString()
          ticket.reservationExpiresAt = expiresAt.toISOString()
          ticket.checkoutToken = checkoutToken
          await redis.set(`drop:ticket:${ticketId}`, JSON.stringify(ticket))
        }
      }

      // expire old reservations
      const expired = await ReservationModel.find({
        status: 'PENDING',
        expiresAt: { $lte: new Date() },
      })
        .limit(100)
        .exec()

      for (const r of expired) {
        r.status = 'EXPIRED'
        await r.save()
        await DropModel.updateOne(
          { _id: r.dropId, allocated: { $gt: 0 } },
          { $inc: { allocated: -1 } },
        )
      }
    } catch (err) {
      console.error('[drop-worker] error', err)
    }
  }

  // main loop
  setInterval(processQueues, 500)
}

bootstrap().catch((err) => {
  console.error(err)
  process.exit(1)
})

