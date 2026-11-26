import type { Brand } from '@repo/utils'
import z from 'zod'
import type { CurriculumItem } from '../curriculum-item/curriculum-item.js'
import type { GradeLevel } from '../gradelevel/gradelevel.js'
import type { Semester } from '../semester/semester.js'
import type { EducationTrack } from '../settings/education-tracks.js'

export type CurriculumItemSemesterId = Brand<string, 'curriculumItemSemester'>

const EDUCATION_TRACK_SHORT: Record<EducationTrack, string> = {
  GYMNASIAL: 'G',
  INTERMEDIATE_SECONDARY: 'IS',
  LOWER_SECONDARY: 'LS',
  PRIMARY: 'P',
}

// semesterId/curriculumItemId/educationTrack/gradeLevel
export const createCurriculumItemSemesterId = ({
  semesterId,
  curriculumItemId,
  educationTrack,
  gradeLevel,
}: {
  semesterId: Semester['id']
  curriculumItemId: CurriculumItem['id']
  educationTrack: EducationTrack
  gradeLevel: GradeLevel
}): CurriculumItemSemesterId => {
  const short = EDUCATION_TRACK_SHORT[educationTrack]

  if (!short) {
    throw new Error(`Invalid education track: ${educationTrack}`)
  }

  return `${semesterId}/${curriculumItemId}/${short}/${gradeLevel}` as CurriculumItemSemesterId
}

export const CurriculumItemSemesterIdSchema = z
  .string()
  .refine((id) => id.split('/').filter(Boolean).length === 4, {
    message:
      'Invalid CurriculumItemSemester id. Expected format: semesterId/curriculumItemId/educationTrack/gradeLevel',
  })
  .transform((id) => id as CurriculumItemSemesterId)
