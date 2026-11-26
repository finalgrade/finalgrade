import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { AssessmentIdSchema } from '#api/library/entites/assessment/assessment.js'
import { AssessmentTypeSchema } from '#api/library/entites/assessment/assessment-type.js'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const UpsertAssessmentInputSchema = z.object({
  classGroupId: ClassGroupIdSchema.nullable(),
  displayName: NameSchema,
  id: AssessmentIdSchema,
  semesterId: SemesterIdSchema,
  subjectId: SubjectIdSchema,
  teachingGroupId: TeachingGroupIdSchema.nullable(),
  type: AssessmentTypeSchema,
  writtenAt: IsoDateSchema.nullable(),
})

export type UpsertAssessmentInput = z.infer<typeof UpsertAssessmentInputSchema>
