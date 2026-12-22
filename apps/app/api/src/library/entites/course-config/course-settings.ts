import z from 'zod'
import { SemesterIdSchema } from '../semester/semester.js'

export const CourseSettingsSchema = z.object({
  cancelled: z.boolean(), // "nicht erteilt" in the UI
  // lessons: z.array(
  //   z.object({
  //     date: z.date(),
  //     startTime: z.string(),
  //     endTime: z.string(),
  //   })
  // ),
  enabledAchievementLevel: z.boolean(),
  // The semester in which the course is teached epochally. If null, the course is not taught epochally.
  epochalSemesterId: SemesterIdSchema.nullable(),
  semesterDescriptions: z.partialRecord(SemesterIdSchema, z.string()),
})

export type CourseSettings = z.infer<typeof CourseSettingsSchema>

export const DEFAULT_COURSE_SETTINGS = CourseSettingsSchema.decode({
  cancelled: false,
  enabledAchievementLevel: false,
  epochalSemesterId: null,
  semesterDescriptions: {},
})
