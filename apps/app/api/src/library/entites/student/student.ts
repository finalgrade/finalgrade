import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { IsoDate } from '#api/library/helper/schema.js'
import type { User } from '../user/user.js'

export const StudentIdSchema = NanoIdSchema.transform(
  (id) => id as Student['id']
)

export interface Student {
  id: Brand<string, 'student'>
  userId: User['id'] | null
  firstName: string
  lastName: string
  dateOfBirth: IsoDate | null
  placeOfBirth: string | null
  active: boolean
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}
