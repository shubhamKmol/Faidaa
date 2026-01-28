import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { Request } from 'express'
import { AuthService } from '@/auth/auth.service'
import { UserContext } from '@/common/types/user-context.type'

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: UserContext }>()
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing auth token')
    }
    const token = authHeader.slice('Bearer '.length)
    const decoded = await this.auth.verifyFirebaseIdToken(token)

    req.user = {
      userId: decoded.uid,
      email: decoded.email,
      phone: (decoded as any).phone,
      firebaseUid: decoded.uid,
    }
    return true
  }
}

