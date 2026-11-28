import type { Grade } from '../entites/grade/grade.js'
import { cleanGradeValue } from './helper/clean-grade-value.js'

export const cleanGrade = (g: Grade): Grade => {
  const value = g.type === 'REGULAR' ? cleanGradeValue(g.value) : null
  const suffix = g.type === 'REGULAR' ? g.suffix : null

  return {
    ...g,
    suffix,
    value: value || '',
  }
}
