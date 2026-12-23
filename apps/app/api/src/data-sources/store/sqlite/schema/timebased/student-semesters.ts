import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { StudentSubjectSemesterIdSchema } from '#api/library/entites/student-subject-semester/student-subject-semester-id.js'
import { OptionIdSchema } from '#api/library/entites/templates/options/option-id.js'
import { TemplateStylePresetIdentifierSchema } from '#api/library/entites/templates/style-presets/custom-style-preset.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'
import type { DocumentText } from '#api/library/entites/text-template/document-text.js'
import { TextTemplateIdSchema } from '#api/library/entites/text-template/text-template.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

const SelectedTextTemplateSchema = z.object({
  templateId: TextTemplateIdSchema,
  variantIds: z.string().array(),
})

const TemplateSemesterOptionsOverrideMapSchema = z.partialRecord(
  TemplateNameSchema,
  z.record(
    OptionIdSchema,
    z.object({
      value: z.unknown(),
    })
  )
)

const TemplateStylePresetMapSchema = z.partialRecord(
  TemplateNameSchema,
  TemplateStylePresetIdentifierSchema
)

export const StudentSemesterDataSchema = new VersionedSchema(
  'v1',
  z.object({
    config: z.object({
      absenceExcused: z.number().int().nonnegative().nullable(),
      absenceUnexcused: z.number().int().nonnegative().nullable(),
      comments: z.object({
        performance: z.object({
          additionalComment: z.string().transform((val) => val as DocumentText),
          selectedTemplates: z.array(SelectedTextTemplateSchema),
        }),
        student: z.object({
          additionalComment: z.string().transform((val) => val as DocumentText),
          selectedTemplates: z.array(SelectedTextTemplateSchema),
        }),
      }),
      dateOfReportIssue: z.iso.date().nullable(),
      educationTrack: z.enum([
        'PRIMARY',
        'LOWER_SECONDARY',
        'INTERMEDIATE_SECONDARY',
        'GYMNASIAL',
      ]),
      excludedStudentSubjectSemesters: StudentSubjectSemesterIdSchema.array(),
      hasPromotionRisk: z.boolean().nullable(),
      isLeaving: z.iso.datetime().nullable(),
      isPromoted: z.boolean().nullable(),
      lockedAt: z.iso.datetime().nullable(),
      lockedByAdmin: z.boolean(),
      narrativeEvaluation: z.string().transform((val) => val as DocumentText),
      templateSemesterOptionsOverrideMap:
        TemplateSemesterOptionsOverrideMapSchema,
      templateStylePresetMap: TemplateStylePresetMapSchema,
    }),
  })
)

export type StudentSemesterData = z.infer<
  typeof StudentSemesterDataSchema.currentSchema
>

export type SqliteStudentSemester = SqliteDB['student_semesters']
