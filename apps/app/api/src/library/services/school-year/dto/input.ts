import { z } from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { UpsertSemesterInputSchema } from '../../semesters/dto/input.js'

export const CreateSchoolYearInputSchema = z.object({
  enableCopyClassGroupTeachers: z.boolean().default(true),
  enableCopyTeachingGroups: z.boolean().default(false),
  newClassGroups: z.array(
    z.object({
      educationTrack: EducationTrackSchema,
      id: ClassGroupIdSchema,
      index: z.number().int().min(0),
    })
  ),
  semesters: z
    .array(UpsertSemesterInputSchema.omit({ schoolYearId: true }))
    .min(2),
  studentsWithChanges: z.array(
    z.object({
      isLeaving: z.boolean(),
      newClassGroupId: ClassGroupIdSchema.nullable(),
      studentId: StudentIdSchema,
    })
  ),
})

export type CreateSchoolYearInput = z.infer<typeof CreateSchoolYearInputSchema>
