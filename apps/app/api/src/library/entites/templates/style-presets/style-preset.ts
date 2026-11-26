import { type Brand, NameSchema } from '@repo/utils'
import z from 'zod'
import { OptionValueOverrideMapSchema } from '../options/option-override.js'

export type TemplateStylePresetName = Brand<string, 'TemplateStylePresetName'>

export const TemplateStylePresetNameSchema = z
  .string()
  .transform((id) => id as TemplateStylePresetName)

export const TemplateStylePresetSchema = z.object({
  description: z.string(),
  displayName: NameSchema,
  name: TemplateStylePresetNameSchema,
  styleOptions: OptionValueOverrideMapSchema,
})

export type TemplateStylePreset = z.infer<typeof TemplateStylePresetSchema>
