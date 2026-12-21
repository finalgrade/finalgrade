import z from 'zod'
import type { CurriculumItem } from '../curriculum-item/curriculum-item.js'
import type { GradeLevel } from '../gradelevel/gradelevel.js'
import type { Semester } from '../semester/semester.js'
import type { EducationTrack } from '../settings/education-tracks.js'
import type { DocumentText } from '../text-template/document-text.js'
import type { CurriculumItemSemesterId } from './curriculum-item-semester-id.js'
import type { SubjectArea } from './subject-area.js'

export const GroupingModeSchema = z.enum(['class', 'group'])
export type GroupingMode = z.infer<typeof GroupingModeSchema>

export const SubjectCategorySchema = z.enum(['major', 'minor'])
export type SubjectCategory = z.infer<typeof SubjectCategorySchema>

export interface CurriculumItemSemester {
  id: CurriculumItemSemesterId
  curriculumItemId: CurriculumItem['id']
  semesterId: Semester['id']
  educationTrack: EducationTrack
  gradeLevel: GradeLevel
  subjectArea: SubjectArea
  active: boolean
  category: SubjectCategory
  isMandatory: boolean
  reportComment: DocumentText
  groupingMode: GroupingMode
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}
