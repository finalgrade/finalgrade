import type { TeachingGroup } from '../entites/teaching-groups/teaching-group.js'
import { cleanGradeLevels } from './helper/clean-grade-levels.js'

export const cleanTeachingGroup = (g: TeachingGroup): TeachingGroup => {
  return {
    ...g,
    gradeLevels: cleanGradeLevels(g.gradeLevels),
    index: Math.round(g.index),
  }
}
