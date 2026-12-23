import type { GradeLevel } from '#api/library/entites/gradelevel/gradelevel.js'

export const cleanGradeLevels = (gradeLevels: GradeLevel[]): GradeLevel[] => {
  return [...gradeLevels]
    .map((g) => Math.round(g) as GradeLevel)
    .toSorted((a, b) => a - b)
}
