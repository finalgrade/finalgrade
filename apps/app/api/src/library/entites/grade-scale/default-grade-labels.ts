import type { GradeScale } from './grade-scale.js'

export const DEFAULT_GRADE_SCALE: Pick<
  GradeScale,
  'bestGrade' | 'worstGrade' | 'gradeLabels'
> = {
  bestGrade: 1,
  gradeLabels: [
    'sehr gut',
    'gut',
    'befriedigend',
    'ausreichend',
    'mangelhaft',
    'ungenügend',
  ],
  worstGrade: 6,
}
