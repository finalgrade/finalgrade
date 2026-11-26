import type { z } from 'zod'
import { SettingsSchema } from '#api/library/entites/settings/settings.js'

export const SettingsInputSchema = SettingsSchema.partial()

export type SettingsInput = z.infer<typeof SettingsInputSchema>
