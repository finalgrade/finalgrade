import type { Grade } from '../entites/grade/grade.js'
import { cleanGradeValue } from './helper/clean-grade-value.js'

export const cleanGrade = (g: Grade): Grade => {
  if (g.value.type === 'REGULAR') {
    const value = cleanGradeValue(g.value.value) || ''
    return {
      ...g,
      value: {
        suffix: value ? g.value.suffix : null,
        type: 'REGULAR',
        value,
      },
    }
  }

  return {
    ...g,
  }
}
