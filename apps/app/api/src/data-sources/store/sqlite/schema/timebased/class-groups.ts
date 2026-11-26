import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { TemplateStylePresetIdentifierSchema } from '#api/library/entites/templates/style-presets/custom-style-preset.js'
import type { DocumentText } from '#api/library/entites/text-template/document-text.js'
import type { TextTemplate } from '#api/library/entites/text-template/text-template.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const ClassGroupDataSchema = new VersionedSchema(
  'v1',
  z.object({
    gradeLevel: GradeLevelSchema,
    semesterConfig: z.record(
      z.string(),
      z.object({
        comments: z.object({
          performance: z.object({
            additionalComment: z.string().transform((val) => val as DocumentText),
            selectedTemplates: z.array(
              z.object({
                templateId: z
                  .string()
                  .transform((val) => val as TextTemplate['id']),
                variantIds: z.string().array(),
              })
            ),
          }),
          student: z.object({
            additionalComment: z.string().transform((val) => val as DocumentText),
            selectedTemplates: z.array(
              z.object({
                templateId: z
                  .string()
                  .transform((val) => val as TextTemplate['id']),
                variantIds: z.string().array(),
              })
            ),
          }),
        }),
        dateOfConferenceDecision: IsoDateSchema.nullable(),
        stylePreset: TemplateStylePresetIdentifierSchema.nullable(),
      })
    ),
  })
)

export type ClassGroupData = z.infer<typeof ClassGroupDataSchema.currentSchema>

export type SqliteClassGroup = SqliteDB['class_groups']
