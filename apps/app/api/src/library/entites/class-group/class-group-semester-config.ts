import z from 'zod'
import { IsoDateSchema } from '#api/library/helper/schema.js'
import { SelectedTextTemplateSchema } from '../student-semester/student-semester-config.js'
import { TemplateStylePresetIdentifierSchema } from '../templates/style-presets/custom-style-preset.js'
import { DocumentTextSchema } from '../text-template/document-text.js'

export const ClassGroupSemesterConfigSchema = z.object({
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
  dateOfConferenceDecision: IsoDateSchema.nullable(),
  stylePreset: TemplateStylePresetIdentifierSchema.nullable(),
})

export type ClassGroupSemesterConfig = z.infer<
  typeof ClassGroupSemesterConfigSchema
>

export const DEFAULT_CLASS_GROUP_SEMESTER_CONFIG =
  ClassGroupSemesterConfigSchema.decode({
    comments: {
      performance: {
        additionalComment: '',
        selectedTemplates: [],
      },
      student: {
        additionalComment: '',
        selectedTemplates: [],
      },
    },
    dateOfConferenceDecision: null,
    stylePreset: null,
  })
