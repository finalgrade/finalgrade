import { createNanoId } from '@repo/utils'
import type { User } from '../../entites/user/user.js'
import { hashPassword } from './helper.js'

export const createDefaultAdminUser = async (): Promise<User> => {
  const now = new Date()
  return {
    active: true,
    createdAt: now,
    deletedAt: null,
    email: null,
    id: createNanoId<User['id']>(),
    lastLoginAt: null,
    name: 'admin',
    password: await hashPassword('admin'),
    roles: ['ADMIN'],
    updatedAt: now,
  }
}
