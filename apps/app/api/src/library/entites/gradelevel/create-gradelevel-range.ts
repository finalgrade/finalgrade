import { range } from 'remeda'
import type { GradeLevel } from './gradelevel.js'

export const createGradeLevelRange = (
  minGradeLevel: GradeLevel,
  maxGradeLevel: GradeLevel
): GradeLevel[] => {
  if (minGradeLevel > maxGradeLevel) {
    throw new Error('minGradeLevel must be less than or equal to maxGradeLevel')
  }

  return range(minGradeLevel, maxGradeLevel + 1) as GradeLevel[]
}
