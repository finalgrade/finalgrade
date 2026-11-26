import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { GermanStateSchema } from '#api/library/entites/settings/german-states.js'
import { DocumentTypeSchema } from '#api/library/entites/templates/document-type.js'
import { DocumentValidationSchema } from '#api/library/entites/templates/document-validation.js'
import { OptionIdSchema } from '#api/library/entites/templates/options/option-id.js'
import { PaperSizeSchema } from '#api/library/entites/templates/paper-sizes.js'
import { TemplateStylePresetNameSchema } from '#api/library/entites/templates/style-presets/style-preset.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'
import { OptionDefinitionV1InputSchema } from './options.js'

const TemplatePresetOptionValueMap = z.record(OptionIdSchema, z.unknown())

export const TemplatePresetV1InputSchema = z.object({
  description: z.string(),
  displayName: NameSchema,
  name: TemplateStylePresetNameSchema,
  styleOptions: TemplatePresetOptionValueMap.optional(),
})

export const TemplateV1InputSchema = z.object({
  description: z.string(),
  dir: z.string(),
  displayName: NameSchema,
  documentType: DocumentTypeSchema,
  name: TemplateNameSchema,
  orientation: z.enum(['portrait', 'landscape']).default('portrait'),
  overflow: z.enum(['visible', 'hidden']).default('hidden'),
  pages: z.array(z.string()),
  semesterOptions: OptionDefinitionV1InputSchema.array(),
  size: PaperSizeSchema,
  state: GermanStateSchema,
  styleOptions: OptionDefinitionV1InputSchema.array(),
  stylePresets: TemplatePresetV1InputSchema.array(),
  validations: DocumentValidationSchema.array(),
})

export type TemplateV1Input = z.infer<typeof TemplateV1InputSchema>

export const TemplatesManifestV1InputSchema = z.object({
  documentDataVersion: z.enum(['v1']),
  files: z.object({
    style: z.string().default('style.css'),
  }),
  manifestVersion: z.enum(['v1']),
  templates: z.record(TemplateNameSchema, TemplateV1InputSchema),
})

export type TemplatesManifestV1Input = z.infer<
  typeof TemplatesManifestV1InputSchema
>
