import type { ClassGroup } from '#api/library/entites/class-group/class-group.js'
import type { GradeLevel } from '#api/library/entites/gradelevel/gradelevel.js'

export const classGroupIndexToLetter = (index: number): string => {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'
  return alphabet[index] || ''
}

export const createClassGroupDisplayName = ({
  index: classGroupIndex,
  gradeLevel,
}: Partial<{
  index: ClassGroup['index']
  gradeLevel: GradeLevel
}>): string => {
  if (classGroupIndex === undefined || gradeLevel === undefined) {
    return ''
  }

  const letter = classGroupIndexToLetter(classGroupIndex)
  return gradeLevel.toString().padStart(2, '0') + letter
}
