import { TemplatePresetV1InputSchema } from '@repo/api/library/contracts/templates-manifest/v1/manifest.js'
import { OptionDefinitionV1InputSchema } from '@repo/api/library/contracts/templates-manifest/v1/options.js'
import { SchoolYearIdSchema } from '@repo/api/library/entites/semester/school-year-id.js'
import { GermanStateSchema } from '@repo/api/library/entites/settings/german-states.js'
import { DocumentTypeSchema } from '@repo/api/library/entites/templates/document-type.js'
import { DocumentValidationSchema } from '@repo/api/library/entites/templates/document-validation.js'
import { TemplateNameSchema } from '@repo/api/library/entites/templates/template.js'
import { NameSchema, VersionedSchema } from '@repo/utils'
import z from 'zod'

export const TemplateReleaseManifestSchema = new VersionedSchema(
  'v1',
  z.object({
    description: z.string(),
    displayName: NameSchema,
    documentType: DocumentTypeSchema,
    name: TemplateNameSchema,
    release: z.object({
      dir: z.string(),
      documentDataVersion: z.enum(['v1']),
      name: TemplateNameSchema,
      orientation: z.enum(['portrait', 'landscape']).default('portrait'),
      overflow: z.enum(['visible', 'hidden']).default('hidden'),
      pages: z.array(z.string()),
      semesterOptions: OptionDefinitionV1InputSchema.array(),
      state: GermanStateSchema,
      style: z.string(),
      styleOptions: OptionDefinitionV1InputSchema.array(),
      stylePresets: TemplatePresetV1InputSchema.array(),
      validations: DocumentValidationSchema.array(),
      validFrom: z.object({
        schoolYearId: SchoolYearIdSchema,
        semesterIndex: z.number().int().nonnegative(),
      }),
    }),
  })
)

export type TemplateReleaseManifest = z.infer<
  typeof TemplateReleaseManifestSchema.currentSchema
>
