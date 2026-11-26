import { NameSchema } from '@repo/utils'
import z from 'zod'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const SemesterGradeLevelConfigSchema = z.object({
  overrides: z.object({
    dateOfReportIssue: IsoDateSchema.nullable(),
    displayName: NameSchema.nullable(),
    endsAt: IsoDateSchema.nullable(),
    startsAt: IsoDateSchema.nullable(),
  }),
})

export type SemesterGradeLevelConfig = z.infer<
  typeof SemesterGradeLevelConfigSchema
>
