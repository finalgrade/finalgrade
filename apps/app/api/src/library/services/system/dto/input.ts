import { NameSchema } from '@repo/utils'
import z from 'zod'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import { GermanStateSchema } from '#api/library/entites/settings/german-states.js'

export const InitInputSchema = z.object({
  adminUserDisplayName: NameSchema.min(1, 'Admin displayname is required'),
  adminUserPassword: z.string(),
  educationTracks: EducationTrackSchema.array().min(
    1,
    'minimum one education track is required'
  ),
  germanState: GermanStateSchema,
  initCommonData: z.boolean(),
  schoolName: NameSchema.min(1, 'School name is required'),
})

export type InitInputSchema = z.infer<typeof InitInputSchema>
