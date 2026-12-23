import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { SemesterGradeLevelConfigSchema } from '#api/library/entites/semester/semester-config.js'
import { SemesterSettingsSchema } from '#api/library/entites/semester/semester-settings.js'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const SemesterOutputSchema = z.object({
  dateOfReportIssue: IsoDateSchema.nullable(),
  displayName: NameSchema,
  endsAt: z.string(),
  gradeLevelConfigByTrack: z.partialRecord(
    EducationTrackSchema,
    z.record(GradeLevelSchema, SemesterGradeLevelConfigSchema)
  ),
  id: SemesterIdSchema,
  index: z.number().int().nonnegative(),
  schoolYearId: SchoolYearIdSchema,
  settings: SemesterSettingsSchema,
  startsAt: z.string(),
})

export type SemesterOutput = z.infer<typeof SemesterOutputSchema>
