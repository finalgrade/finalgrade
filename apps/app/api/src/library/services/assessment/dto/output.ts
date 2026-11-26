import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { AssessmentIdSchema } from '#api/library/entites/assessment/assessment.js'
import { AssessmentTypeSchema } from '#api/library/entites/assessment/assessment-type.js'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const ListAssessmentArgsSchema = z
  .object({
    ids: AssessmentIdSchema.array().min(1),
  })
  .or(
    z.object({
      group: z
        .object({
          groupIds: ClassGroupIdSchema.array().min(1),
          groupType: z.literal('classGroup'),
        })
        .or(
          z.object({
            groupIds: TeachingGroupIdSchema.array().min(1),
            groupType: z.literal('teachingGroup'),
          })
        )
        .nullable(),
      schoolYearId: SchoolYearIdSchema,
      subjectIds: SubjectIdSchema.array(),
    })
    // .and(
    //   z
    //     .object({
    //       groupId: ClassGroupIdSchema.array().min(1),
    //       groupType: z.literal('classGroup'),
    //     })
    //     .or(
    //       z.object({
    //         groupId: TeachingGroupIdSchema.array().min(1),
    //         groupType: z.literal('teachingGroup'),
    //       })
    //     )
    // )
  )

export type ListAssessmentArgs = z.infer<typeof ListAssessmentArgsSchema>

export const AssessmentOutputSchema = z.object({
  classGroupId: ClassGroupIdSchema.nullable(),
  createdAt: z.iso.datetime(),
  displayName: NameSchema,
  id: AssessmentIdSchema,
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  subjectId: SubjectIdSchema,
  teachingGroupId: TeachingGroupIdSchema.nullable(),
  type: AssessmentTypeSchema,
  updatedAt: z.iso.datetime(),
  writtenAt: IsoDateSchema.nullable(),
})

export type AssessmentOutput = z.infer<typeof AssessmentOutputSchema>
