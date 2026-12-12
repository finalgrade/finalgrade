import type { Brand } from '@repo/utils'
import z from 'zod'
import type { DocumentDataVersionLiteral } from '../document-data/output/types.js'
import type { SchoolYearId } from '../semester/school-year-id.js'
import type { TemplatesPackage } from '../templates-input/template-package.js'
import type { DocumentType } from './document-type.js'
import type { DocumentValidation } from './document-validation.js'
import type { OptionDefinition } from './options/definitions/index.js'
import type { TemplateStylePreset } from './style-presets/style-preset.js'
import type { TemplateConfig } from './template-config.js'

export const TemplateNameSchema = z
  .string()
  .transform((id) => id as Template['name'])

export type TemplateName = z.infer<typeof TemplateNameSchema>

export interface TemplateRelease {
  dir: string // relative path to the base directory of the template
  documentDataVersion: DocumentDataVersionLiteral
  stylePresets: TemplateStylePreset[]
  styleOptionDefinitions: OptionDefinition[]
  semesterOptionDefinitions: OptionDefinition[]
  validations: DocumentValidation[]
  /**
   * First academic semester for which this release applies.
   */
  validFromSemester: {
    semesterIndex: number
    schoolYearId: SchoolYearId
  }
  files: {
    pages: string[] // paths to additional page files
    style: string // path to the style file
  }
}

export type Template = {
  name: Brand<string, 'template-name'>
  displayName: string
  description: string
  package: TemplatesPackage
  documentType: DocumentType
  config: TemplateConfig
  releases: TemplateRelease[]
  createdAt: Date
  updatedAt: Date
}
