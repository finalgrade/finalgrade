import { z } from 'zod'
import type { OptionId } from '../option-id.js'
import { OptionTypeBaseSchema } from './base.js'
import { BooleanOptionTypeSchema } from './boolean.js'
import { DateOptionTypeSchema } from './date.js'
import { FontOptionTypeSchema } from './font.js'
import { ImageOptionTypeSchema } from './image.js'
import { NumberOptionTypeSchema } from './number.js'
import { ParsingErrorOptionTypeSchema } from './parsing-error.js'
import { MultiSelectOptionTypeSchema } from './select-multi.js'
import { SingleSelectOptionTypeSchema } from './select-single.js'
import {
  SubjectSelectOptionTypeSchema,
  SubjectSelectOptionTypeValueSchema,
} from './subject.js'
import { TextOptionTypeSchema } from './text.js'

export const OptionDefinitionUnionSchema = z.discriminatedUnion('type', [
  ParsingErrorOptionTypeSchema,
  BooleanOptionTypeSchema,
  TextOptionTypeSchema,
  NumberOptionTypeSchema,
  SingleSelectOptionTypeSchema,
  MultiSelectOptionTypeSchema,
  ImageOptionTypeSchema,
  FontOptionTypeSchema,
  SubjectSelectOptionTypeSchema,
  DateOptionTypeSchema,
])

export type OptionDefinitionUnion = z.infer<typeof OptionDefinitionUnionSchema>

export const OptionDefinitionSchema = OptionDefinitionUnionSchema.and(
  OptionTypeBaseSchema
).catch(() => ({
  description: 'This option definition has an malformed structure.',
  id: 'unknown' as OptionId,
  label: 'Unknown Option Definition',
  type: 'option-type-parsing-error-fallback' as const,
}))

export type OptionDefinition = z.infer<typeof OptionDefinitionSchema>

export const OptionDefinitionValueSchema: Record<
  OptionDefinition['type'],
  z.ZodType
> = {
  boolean: BooleanOptionTypeSchema.shape.defaultValue,
  date: DateOptionTypeSchema.shape.defaultValue,
  font: FontOptionTypeSchema.shape.defaultValue,
  image: z.string(),
  'multi-select': MultiSelectOptionTypeSchema.shape.defaultValue,
  number: NumberOptionTypeSchema.shape.defaultValue,
  'option-type-parsing-error-fallback': z.unknown(),
  'single-select': SingleSelectOptionTypeSchema.shape.defaultValue,
  subjects: SubjectSelectOptionTypeValueSchema,
  text: TextOptionTypeSchema.shape.defaultValue,
}
