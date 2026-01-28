import * as admin from 'firebase-admin'
import { ConfigService } from '@/common/config/config.service'

let app: admin.app.App | null = null

export const getFirebaseAdmin = (cfg: ConfigService) => {
  if (!app) {
    const saJson = JSON.parse(cfg.firebaseServiceAccountJson)
    app = admin.initializeApp({
      credential: admin.credential.cert(saJson),
    })
  }
  return app!
}

