import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { SettingsSchema } from '#api/library/entites/settings/settings.js'

export const SettingsOutputSchema = SettingsSchema

export type SettingsOutput = z.infer<typeof SettingsOutputSchema>

export const PublicSettingsOutputSchema = z.object({
  isInitialSetupCompleted: z.boolean(),
  schoolName: NameSchema,
})

export type PublicSettingsOutput = z.infer<typeof PublicSettingsOutputSchema>
