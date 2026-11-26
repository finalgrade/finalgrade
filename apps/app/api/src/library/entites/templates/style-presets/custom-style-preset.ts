import type { Brand } from '@repo/utils'
import { NameSchema, NanoIdSchema } from '@repo/utils'
import z from 'zod'
import { OptionValueOverrideMapSchema } from '../options/option-override.js'
import { TemplateStylePresetNameSchema } from './style-preset.js'

export type CustomTemplateStylePresetId = Brand<
  string,
  'CustomTemplateStylePresetId'
>

export const CustomTemplateStylePresetIdSchema = NanoIdSchema.transform(
  (id) => id as CustomTemplateStylePresetId
)

export const CustomTemplateStylePresetSchema = z.object({
  displayName: NameSchema,
  id: CustomTemplateStylePresetIdSchema,
  styleOptionValueMap: OptionValueOverrideMapSchema,
})

export type CustomTemplateStylePreset = z.infer<
  typeof CustomTemplateStylePresetSchema
>

export const TemplateStylePresetIdentifierSchema =
  TemplateStylePresetNameSchema.or(CustomTemplateStylePresetIdSchema)

export type TemplateStylePresetIdentifier = z.infer<
  typeof TemplateStylePresetIdentifierSchema
>
