import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { DocumentTypeSchema } from '#api/library/entites/templates/document-type.js'
import { DocumentValidationSchema } from '#api/library/entites/templates/document-validation.js'
import { OptionDefinitionSchema } from '#api/library/entites/templates/options/definitions/index.js'
import { TemplateStylePresetSchema } from '#api/library/entites/templates/style-presets/style-preset.js'
import { TemplateConfigSchema } from '#api/library/entites/templates/template-config.js'
import { TemplatesPackageNameSchema } from '#api/library/entites/templates-input/template-package.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const TemplateDataSchema = new VersionedSchema(
  'v1',
  z.object({
    config: TemplateConfigSchema,
    documentType: DocumentTypeSchema,
    package: z.object({
      description: z.string(),
      files: z.object({
        style: z.string(),
      }),
      name: TemplatesPackageNameSchema,
      rootDir: z.string(),
      version: z.string(),
    }),
    releases: z.array(
      z.object({
        dir: z.string(),
        documentDataVersion: z.enum(['v1']),
        files: z.object({
          pages: z.array(z.string()),
        }),
        presets: TemplateStylePresetSchema.array(),
        semesterOptionDefinitions: OptionDefinitionSchema.array(),
        styleOptionDefinitions: OptionDefinitionSchema.array(),
        validations: DocumentValidationSchema.array(),
        validFromSemester: z.object({
          schoolYearId: z.number().int().min(2000).max(2100),
          semesterIndex: z.number().int().nonnegative(),
        }),
      })
    ),
  })
)

export type TemplateData = z.infer<typeof TemplateDataSchema.currentSchema>

export type SqliteTemplate = SqliteDB['templates']
