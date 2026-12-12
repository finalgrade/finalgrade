import { NameSchema } from '@repo/utils'
import z from 'zod'
import { DocumentDataVersionLiteralSchema } from '#api/library/entites/document-data/output/types.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { DocumentTypeSchema } from '#api/library/entites/templates/document-type.js'
import { DocumentValidationSchema } from '#api/library/entites/templates/document-validation.js'
import { OptionDefinitionSchema } from '#api/library/entites/templates/options/definitions/index.js'
import { TemplateStylePresetSchema } from '#api/library/entites/templates/style-presets/style-preset.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'
import { TemplateConfigSchema } from '#api/library/entites/templates/template-config.js'
import { TemplatesPackageNameSchema } from '#api/library/entites/templates-input/template-package.js'

export const TemplateOutputSchema = z.object({
  config: TemplateConfigSchema,
  description: z.string(),
  dir: z.string(),
  displayName: NameSchema,
  documentDataVersion: DocumentDataVersionLiteralSchema,
  documentType: DocumentTypeSchema,
  id: z.string(),
  name: TemplateNameSchema,
  package: z.object({
    description: z.string(),
    name: TemplatesPackageNameSchema,
    version: z.string(),
  }),
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  semesterOptionDefinitions: OptionDefinitionSchema.array(),
  //styleOptionsValues: z.record(z.string(), z.any()),
  styleOptionDefinitions: OptionDefinitionSchema.array(),
  stylePresets: TemplateStylePresetSchema.array(),
  validations: DocumentValidationSchema.array(),
  validFromSemester: z.object({
    schoolYearId: SchoolYearIdSchema,
    semesterIndex: z.number().int().nonnegative(),
  }),
})

export type TemplateOutput = z.infer<typeof TemplateOutputSchema>

export const GetTemplateContentArgsSchema = z.object({
  schoolYearId: SchoolYearIdSchema,
  templateNames: TemplateNameSchema.array(),
})

export type GetTemplateContentArgs = z.infer<
  typeof GetTemplateContentArgsSchema
>

export const TemplateContentOutputSchema = z.object({
  config: TemplateConfigSchema,
  css: z.string(),
  id: z.string(),
  name: TemplateNameSchema,
  pages: z.array(z.string()),
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
})

export type TemplateContentOutput = z.infer<typeof TemplateContentOutputSchema>
