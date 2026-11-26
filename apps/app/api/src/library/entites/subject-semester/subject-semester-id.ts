import type { Brand } from '@repo/utils'
import z from 'zod'
import type { CurriculumItem } from '../curriculum-item/curriculum-item.js'
import { createCurriculumItemSemesterId } from '../curriculum-item-semester/curriculum-item-semester-id.js'
import type { GradeLevel } from '../gradelevel/gradelevel.js'
import type { Semester } from '../semester/semester.js'
import type { EducationTrack } from '../settings/education-tracks.js'
import type { Subject } from '../subject/subject.js'

export type SubjectSemesterId = Brand<string, 'subjectSemester'>

// curriculumItemSemesterId/subjectId
export const createSubjectSemesterId = ({
  semesterId,
  curriculumItemId,
  educationTrack,
  gradeLevel,
  subjectId,
}: {
  semesterId: Semester['id']
  curriculumItemId: CurriculumItem['id']
  educationTrack: EducationTrack
  gradeLevel: GradeLevel
  subjectId: Subject['id']
}): SubjectSemesterId =>
  `${createCurriculumItemSemesterId({
    curriculumItemId,
    educationTrack,
    gradeLevel,
    semesterId,
  })}/${subjectId}` as SubjectSemesterId

export const SubjectSemesterIdSchema = z
  .string()
  .refine((id) => id.split('/').filter(Boolean).length === 5, {
    message:
      'Invalid SubjectSemester id. Expected format: semesterId/curriculumItemId/educationTrack/gradeLevel/subjectId',
  })
  .transform((id) => id as SubjectSemesterId)
