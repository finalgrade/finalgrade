import z from 'zod'
import { TemplateNameSchema } from '../template.js'
import { OptionIdSchema } from './option-id.js'
import { OptionValueOverrideSchema } from './option-override.js'

// indicates in which areas the options can be set, e.g. per student
// maybe per grade level and classGroup in the future
const OptionScopeSchema = z.enum(['student'])

export type OptionScope = z.infer<typeof OptionScopeSchema>

export const TextOptionConfigSchema = z.object({
  allowCustomText: z.boolean(),
  delimiter: z.string(),
  placement: z.enum(['before', 'after']),
  templateNames: z.array(TemplateNameSchema),
  type: z.literal('text'),
})

export const DEFAULT_TEXT_OPTION_CONFIG = TextOptionConfigSchema.decode({
  allowCustomText: true,
  delimiter: ' ',
  placement: 'after',
  templateNames: [],
  type: 'text',
})

const TemplateOptionTypeConfigSchema = z.discriminatedUnion('type', [
  TextOptionConfigSchema,
])

export const TemplateOptionConfigSchema = z.object({
  hidden: z.boolean(),
  optionId: OptionIdSchema,
  // special config per option type:
  optionTypeConfig: TemplateOptionTypeConfigSchema.nullable(),
  override: OptionValueOverrideSchema.nullable(),
})

export type TemplateOptionConfig = z.infer<typeof TemplateOptionConfigSchema>
