import type { Brand } from '@repo/utils'
import z from 'zod'
import type { DocumentDataVersionLiteral } from '../document-data/output/types.js'
import type { TemplatesPackage } from '../templates-input/template-package.js'
import type { DocumentType } from './document-type.js'
import type { DocumentValidation } from './document-validation.js'
import type { OptionDefinition } from './options/definitions/index.js'
import type { PaperFormat } from './paper-sizes.js'
import type { TemplateStylePreset } from './style-presets/style-preset.js'
import type { TemplateConfig } from './template-config.js'

export const TemplateNameSchema = z
  .string()
  .transform((id) => id as Template['name'])

export type TemplateName = z.infer<typeof TemplateNameSchema>

export type Template = {
  name: Brand<string, 'template-name'>
  displayName: string
  description: string
  dir: string // relative path to the base directory of the template
  package: TemplatesPackage
  documentType: DocumentType
  documentDataVersion: DocumentDataVersionLiteral
  files: {
    pages: string[] // paths to additional page files
  }
  page: {
    orientation: 'portrait' | 'landscape'
    size: PaperFormat
    overflow: 'visible' | 'hidden'
  }
  stylePresets: TemplateStylePreset[]
  styleOptionDefinitions: OptionDefinition[]
  semesterOptionDefinitions: OptionDefinition[]
  config: TemplateConfig
  validations: DocumentValidation[]
  createdAt: Date
  updatedAt: Date
}
