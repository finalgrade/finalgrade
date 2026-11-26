import type { User } from '../user/user.js'

export interface PasswordResetToken {
  id: number
  userId: User['id']
  tokenHash: string
  createdAt: Date
}
