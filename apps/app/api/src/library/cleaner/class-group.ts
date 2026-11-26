import type { ClassGroup } from '../entites/class-group/class-group.js'

export const cleanClassGroup = (g: ClassGroup): ClassGroup => {
  // todo: startGradeLevel cleaning

  if (g.index < 0) {
    g.index = 0
  }

  return {
    ...g,
    index: Math.round(g.index),
  }
}
