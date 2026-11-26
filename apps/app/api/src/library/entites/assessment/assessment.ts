import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { IsoDate } from '#api/library/helper/schema.js'
import type { ClassGroup } from '../class-group/class-group.js'
import type { Semester } from '../semester/semester.js'
import type { Subject } from '../subject/subject.js'
import type { TeachingGroup } from '../teaching-groups/teaching-group.js'
import type { AssessmentType } from './assessment-type.js'

export const AssessmentIdSchema = NanoIdSchema.transform(
  (id) => id as Assessment['id']
)

export interface Assessment {
  id: Brand<string, 'assessment'>
  subjectId: Subject['id']
  classGroupId: ClassGroup['id'] | null
  teachingGroupId: TeachingGroup['id'] | null
  semesterId: Semester['id']
  displayName: string
  type: AssessmentType
  writtenAt: IsoDate | null
  createdAt: Date
  updatedAt: Date
}
