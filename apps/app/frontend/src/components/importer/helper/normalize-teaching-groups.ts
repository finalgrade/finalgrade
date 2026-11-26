import { unique } from 'remeda'
import type { ImporterTeachingGroupResult } from '../store/types.js'

export const normalizeTeachingGroupIndexes = (
  teachingGroups: ImporterTeachingGroupResult[]
): ImporterTeachingGroupResult[] => {
  const teachingGroupBySubjectIdAndGradeLevel = new Map<
    string,
    ImporterTeachingGroupResult[]
  >()

  teachingGroups.forEach((tg) => {
    const key = `${tg.subjectId}--${tg.gradeLevels.toSorted((a, b) => a - b).join(',')}`
    const arr = teachingGroupBySubjectIdAndGradeLevel.get(key) || []
    const next = [...arr, tg]
    teachingGroupBySubjectIdAndGradeLevel.set(key, next)
  })

  const teachingGroupsWithPropperIndexs: ImporterTeachingGroupResult[] = []

  teachingGroupBySubjectIdAndGradeLevel.forEach((tgs) => {
    const hasUniqueIndexs =
      unique(tgs.map((tg) => tg.index)).length === tgs.length

    if (hasUniqueIndexs) {
      teachingGroupsWithPropperIndexs.push(
        ...tgs
          .toSorted((a, b) => a.index - b.index)
          .map((tg, index) => ({ ...tg, index }))
      )
      return
    }

    teachingGroupsWithPropperIndexs.push(
      ...tgs
        .toSorted((a, b) => a.index - b.index)
        .toSorted((a, b) =>
          a.sourceDisplayName.localeCompare(b.sourceDisplayName)
        )
        .map((tg, index) => ({ ...tg, index }))
    )
  })

  return teachingGroupsWithPropperIndexs
}
