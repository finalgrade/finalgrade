import type { SelectedTextTemplate } from '@repo/api/library/entites/student-semester/student-semester-config.js'
import type { OptionValueOverrideMap } from '@repo/api/library/entites/templates/options/option-override.js'
import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'

export interface StudentComments {
  selectedTemplates: SelectedTextTemplate[]
  additionalComment: DocumentText
}

export interface StudentReportFormFields {
  absenceExcused: number | null
  absenceUnexcused: number | null
  narrativeEvaluation: DocumentText
  comments: {
    student: StudentComments
    performance: StudentComments
  }
  semesterOptionsOverrideMap: OptionValueOverrideMap
  isPromoted: boolean
  hasPromotionRisk: boolean
  isLeaving: boolean
  isLocked: boolean
  dateOfReportIssue: string | null
}
