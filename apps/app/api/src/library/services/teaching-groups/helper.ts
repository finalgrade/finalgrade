import type { TeachingGroup } from '#api/library/entites/teaching-groups/teaching-group.js'

export const createTeachingGroupSuffix = (input: {
  gradeLevels: TeachingGroup['gradeLevels']
  teachingGroupIndex: number
}): string => {
  return `${input.gradeLevels.map((l) => l.toString().padStart(2, '0')).join('/')}.${input.teachingGroupIndex + 1}`
}

export const createTeachingGroupDisplayName = (input: {
  gradeLevels: TeachingGroup['gradeLevels']
  subjectDisplayName: string
  teachingGroupIndex: number
}): string => {
  return `${input.subjectDisplayName} ${createTeachingGroupSuffix({
    gradeLevels: input.gradeLevels,
    teachingGroupIndex: input.teachingGroupIndex,
  })}`
}
