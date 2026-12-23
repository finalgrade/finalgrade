import z from 'zod'

export const SettingsSchema = z.object({
  isInitialSetupCompleted: z.boolean(),
})

export type Settings = z.infer<typeof SettingsSchema>

export const DEFAULT_SETTINGS = SettingsSchema.decode({
  isInitialSetupCompleted: false,
})
