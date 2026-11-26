import type { Brand, Saluation } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { Subject } from '../subject/subject.js'
import type { User } from '../user/user.js'

export const TeacherIdSchema = NanoIdSchema.transform(
  (id) => id as Teacher['id']
)

export interface Teacher {
  id: Brand<string, 'teacher'>
  userId: User['id'] | null
  alias: string[]
  firstName: string
  lastName: string
  salutation: Saluation
  academicTitle: string
  subjectIds: Subject['id'][]
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}
