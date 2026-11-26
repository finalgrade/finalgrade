import type { Validation } from '@repo/document-validation'
import { z } from 'zod'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import { OptionIdSchema } from '../option-id.js'

export const OptionTypeBaseSchema = z.object({
  description: z.string(),
  id: OptionIdSchema,
  label: z.string(),
  persistence: z
    .enum(['reset-semester', 'reset-schoolyear', 'permanent'])
    .optional(),
  visibility: z
    .object({
      educationTracks: EducationTrackSchema.array().optional(),
      gradeLevels: z.array(z.number()).optional(),
      rules: z
        .object({
          when: z.record(z.string(), z.any()),
        })
        .transform((validation) => validation as Validation<any>)
        .array()
        .optional(),
      semesterIndex: z.number().optional(),
    })
    .optional(),
})
