import type { Grade } from '../entites/grade/grade.js'
import { cleanGradeValue } from './helper/clean-grade-value.js'

export const cleanGrade = (g: Grade): Grade => {
  return {
    ...g,
    value: cleanGradeValue(g.value) || '',
  }
}
