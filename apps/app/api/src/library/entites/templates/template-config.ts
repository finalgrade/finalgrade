import z from 'zod'
import { TemplateOptionConfigSchema } from './options/option-config.js'
import { OptionValueOverrideMapSchema } from './options/option-override.js'
import {
  CustomTemplateStylePresetSchema,
  TemplateStylePresetIdentifierSchema,
} from './style-presets/custom-style-preset.js'

// todo: needs to be semester-aware
export const TemplateConfigSchema = z.object({
  customPresets: z.array(CustomTemplateStylePresetSchema),
  defaultPresetsByGradeLevel: z.record(
    z.string(), // grade level as string
    TemplateStylePresetIdentifierSchema
  ),
  enableStudentPromotionComment: z.boolean(),
  isVisible: z.boolean(),
  semesterOptionConfigs: TemplateOptionConfigSchema.array(),
  styleOptionConfigs: OptionValueOverrideMapSchema,
})

export type TemplateConfig = z.infer<typeof TemplateConfigSchema>

export const DEFAULT_TEMPLATE_CONFIG = TemplateConfigSchema.decode({
  customPresets: [],
  defaultPresetsByGradeLevel: {},
  enableStudentPromotionComment: true,
  isVisible: true,
  semesterOptionConfigs: [],
  styleOptionConfigs: {},
})
