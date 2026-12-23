import z from 'zod'
import { EducationTrackSchema } from '../settings/education-tracks.js'
import { StudentSubjectSemesterIdSchema } from '../student-subject-semester/student-subject-semester-id.js'
import { OptionValueOverrideMapSchema } from '../templates/options/option-override.js'
import { TemplateStylePresetIdentifierSchema } from '../templates/style-presets/custom-style-preset.js'
import { TemplateNameSchema } from '../templates/template.js'
import {
  type DocumentText,
  DocumentTextSchema,
} from '../text-template/document-text.js'
import { TextTemplateIdSchema } from '../text-template/text-template.js'

export const SelectedTextTemplateSchema = z.object({
  templateId: TextTemplateIdSchema,
  variantIds: z.string().array(),
})

export type SelectedTextTemplate = z.infer<typeof SelectedTextTemplateSchema>

export const StudentSemesterConfigSchema = z.object({
  absenceExcused: z.number().int().nonnegative().nullable(),
  absenceUnexcused: z.number().int().nonnegative().nullable(),
  comments: z.object({
    performance: z.object({
      additionalComment: DocumentTextSchema,
      selectedTemplates: z.array(SelectedTextTemplateSchema),
    }),
    student: z.object({
      additionalComment: DocumentTextSchema,
      selectedTemplates: z.array(SelectedTextTemplateSchema),
    }),
  }),
  dateOfReportIssue: z.iso.date().nullable(),
  educationTrack: EducationTrackSchema,
  excludedStudentSubjectSemesters: StudentSubjectSemesterIdSchema.array(), // list of final grade not included in the final grade calculation for this semester (e.g. abitur total grade)
  hasPromotionRisk: z.boolean().nullable(),
  isLeaving: z.iso.datetime().nullable(),
  isPromoted: z.boolean().nullable(),
  lockedAt: z.iso.datetime().nullable(),
  lockedByAdmin: z.boolean(),
  narrativeEvaluation: DocumentTextSchema,
  templateSemesterOptionsOverrideMap: z.partialRecord(
    TemplateNameSchema,
    OptionValueOverrideMapSchema
  ),
  templateStylePresetMap: z.partialRecord(
    TemplateNameSchema,
    TemplateStylePresetIdentifierSchema
  ),
})

export type StudentSemesterConfig = z.infer<typeof StudentSemesterConfigSchema>

export const DEFAULT_STUDENT_SEMESTER_CONFIG =
  StudentSemesterConfigSchema.decode({
    absenceExcused: null,
    absenceUnexcused: null,
    comments: {
      performance: {
        additionalComment: '' as DocumentText,
        selectedTemplates: [],
      },
      student: { additionalComment: '' as DocumentText, selectedTemplates: [] },
    },
    dateOfReportIssue: null,
    educationTrack: 'PRIMARY',
    excludedStudentSubjectSemesters: [],
    hasPromotionRisk: null,
    isLeaving: null,
    isPromoted: null,
    lockedAt: null,
    lockedByAdmin: false,
    narrativeEvaluation: '' as DocumentText,
    templateSemesterOptionsOverrideMap: {},
    templateStylePresetMap: {},
  })
