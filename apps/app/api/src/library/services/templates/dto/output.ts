import { NameSchema } from '@repo/utils'
import z from 'zod'
import { DocumentDataVersionLiteralSchema } from '#api/library/entites/document-data/output/types.js'
import { DocumentTypeSchema } from '#api/library/entites/templates/document-type.js'
import { DocumentValidationSchema } from '#api/library/entites/templates/document-validation.js'
import { OptionDefinitionSchema } from '#api/library/entites/templates/options/definitions/index.js'
import { PaperSizeSchema } from '#api/library/entites/templates/paper-sizes.js'
import { TemplateStylePresetSchema } from '#api/library/entites/templates/style-presets/style-preset.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'
import { TemplateConfigSchema } from '#api/library/entites/templates/template-config.js'
import { TemplatesPackageNameSchema } from '#api/library/entites/templates-input/template-package.js'

export const TemplateOutputSchema = z.object({
  config: TemplateConfigSchema,
  description: z.string(),
  displayName: NameSchema,
  documentDataVersion: DocumentDataVersionLiteralSchema,
  documentType: DocumentTypeSchema,
  name: TemplateNameSchema,
  package: z.object({
    description: z.string(),
    name: TemplatesPackageNameSchema,
    version: z.string(),
  }),
  page: z.object({
    heightMm: z.number(),
    orientation: z.enum(['portrait', 'landscape']),
    overflow: z.enum(['hidden', 'visible']),
    size: PaperSizeSchema,
    widthMm: z.number(),
  }),
  semesterOptionDefinitions: OptionDefinitionSchema.array(),
  //styleOptionsValues: z.record(z.string(), z.any()),
  styleOptionDefinitions: OptionDefinitionSchema.array(),
  stylePresets: TemplateStylePresetSchema.array(),
  validations: DocumentValidationSchema.array(),
})

export type TemplateOutput = z.infer<typeof TemplateOutputSchema>

export const TemplateContentOutputSchema = z.object({
  config: TemplateConfigSchema,
  css: z.string(),
  name: TemplateNameSchema,
  pages: z.array(z.string()),
})

export type TemplateContentOutput = z.infer<typeof TemplateContentOutputSchema>
