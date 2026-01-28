import { IsString } from 'class-validator'

export class JoinDropDto {
  @IsString()
  deviceFingerprint!: string
}

