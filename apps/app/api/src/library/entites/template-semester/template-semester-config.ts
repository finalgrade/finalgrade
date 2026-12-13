import z from 'zod'
import { TemplateOptionConfigSchema } from '../templates/options/option-config.js'
import { OptionValueOverrideMapSchema } from '../templates/options/option-override.js'
import {
  CustomTemplateStylePresetSchema,
  TemplateStylePresetIdentifierSchema,
} from '../templates/style-presets/custom-style-preset.js'

export const TemplateSemesterConfigSchema = z.object({
  customPresets: z.array(CustomTemplateStylePresetSchema),
  defaultPresetsByGradeLevel: z.record(
    z.string(), // grade level as string
    TemplateStylePresetIdentifierSchema
  ),
  enableStudentPromotionComment: z.boolean(),
  semesterOptionConfigs: TemplateOptionConfigSchema.array(),
  styleOptionConfigs: OptionValueOverrideMapSchema,
})

export type TemplateConfig = z.infer<typeof TemplateSemesterConfigSchema>

export const DEFAULT_TEMPLATE_SEMESTER_CONFIG =
  TemplateSemesterConfigSchema.decode({
    customPresets: [],
    defaultPresetsByGradeLevel: {},
    enableStudentPromotionComment: true,
    semesterOptionConfigs: [],
    styleOptionConfigs: {},
  })
