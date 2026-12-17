import z from 'zod'
import type { CalculationSetting } from '../calculation-settings/calculation-settings.js'
import type { CurriculumItemSemester } from '../curriculum-item-semester/curriculum-item-semester.js'
import type { Subject } from '../subject/subject.js'
import type { DocumentText } from '../text-template/document-text.js'
import type { SubjectSemesterId } from './subject-semester-id.js'

export const CalculationScopeSchema = z.enum(['semester', 'year'])
export type CalculationScope = z.infer<typeof CalculationScopeSchema>

export const BilingualSchema = z.enum(['en']).nullable()
export type Bilingual = z.infer<typeof BilingualSchema>

export interface SubjectSemester {
  id: SubjectSemesterId
  curriculumItemId: CurriculumItemSemester['curriculumItemId']
  semesterId: CurriculumItemSemester['semesterId']
  educationTrack: CurriculumItemSemester['educationTrack']
  gradeLevel: CurriculumItemSemester['gradeLevel']
  active: boolean // false: the subject does not exist in this year
  calculationScope: CalculationScope
  calculationSettingsId: CalculationSetting['id'] | null
  examEnabled: boolean
  graded: boolean
  bilingual: Bilingual
  reportComment: DocumentText
  subjectId: Subject['id']
  createdAt: Date
  updatedAt: Date
}
