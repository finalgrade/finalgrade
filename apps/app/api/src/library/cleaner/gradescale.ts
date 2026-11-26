import { range } from 'remeda'
import type { GradeScale } from '../entites/grade-scale/grade-scale.js'

export const cleanGradeScale = (g: GradeScale): GradeScale => {
  const minGrade = Math.min(g.bestGrade, g.worstGrade)
  const maxGrade = Math.max(g.bestGrade, g.worstGrade)

  const cleanLabels = g.gradeLabels
    ? range(0, maxGrade - minGrade + 1).map((i) => g.gradeLabels?.[i] || '')
    : null

  return {
    ...g,
    gradeLabels: cleanLabels,
  }
}
