import type { Assessment } from '@repo/api/library/entites/assessment/assessment.js'
import type { GradeFormFields } from '../grade-selector-table/form.js'

export interface AssessmentsGradesFormFields extends GradeFormFields {
  displayName: string
  type: Assessment['type']
  writtenAt: Assessment['writtenAt']
}
