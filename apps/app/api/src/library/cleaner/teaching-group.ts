import type { GradeLevel } from '../entites/gradelevel/gradelevel.js'
import type { TeachingGroup } from '../entites/teaching-groups/teaching-group.js'
import { cleanGradeLevels } from './helper/clean-grade-levels.js'

export const cleanTeachingGroup = (
  g: TeachingGroup,
  options: {
    minGradeLevel: GradeLevel
    maxGradeLevel: GradeLevel
  }
): TeachingGroup => {
  const gradeLevels = g.gradeLevels
    .filter((gl) => gl >= options.minGradeLevel && gl <= options.maxGradeLevel)
    .sort((a, b) => a - b)

  return {
    ...g,
    gradeLevels: cleanGradeLevels(gradeLevels),
    index: Math.round(g.index),
  }
}
