import type { CurriculumItem } from '@repo/api/library/entites/curriculum-item/curriculum-item.js'
import { createCurriculumItemSemesterId } from '@repo/api/library/entites/curriculum-item-semester/curriculum-item-semester-id.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { curriculumItemCollection } from '@/api/db/curriculum-item.js'
import { curriculumItemSemesterCollection } from '@/api/db/curriculum-item-semesters.js'
import { subjectSemesterCollection } from '@/api/db/subject-semesters.js'
import { subjectCollection } from '@/api/db/subjects.js'
import { useActiveSchoolYear } from '@/api/queries.js'

interface SubjectsWithTeachingGroups {
  curriculumItemId: CurriculumItem['id']
  curriculumDisplayName: string
  subjects: {
    id: Subject['id']
    displayName: Subject['displayName']
  }[]
}

export const useSubjectsWithTeachingGroups = (
  gradeLevels: GradeLevel[]
): SubjectsWithTeachingGroups[] => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: curriculumItemSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!gradeLevels.length) {
        return undefined
      }

      return q
        .from({ cis: curriculumItemSemesterCollection })
        .where(({ cis }) =>
          and(
            eq(cis.schoolYearId, activeSchoolYear.schoolYearId),
            eq(cis.active, true)
          )
        )
    },
  })

  const { data: subjectSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!gradeLevels.length) {
        return undefined
      }

      return q
        .from({ ss: subjectSemesterCollection })
        .where(({ ss }) => eq(ss.schoolYearId, activeSchoolYear.schoolYearId))
        .where(({ ss }) => eq(ss.active, true))
    },
  })

  const { data: subjects = [] } = useLiveQuery({
    query: (q) => q.from({ s: subjectCollection }),
  })

  const { data: curriculumItems = [] } = useLiveQuery({
    query: (q) => q.from({ c: curriculumItemCollection }),
  })

  return useMemo(() => {
    if (!gradeLevels.length) {
      return []
    }

    const groupItemSemesterIds = new Set(
      curriculumItemSemesters
        .filter(
          (cis) =>
            cis.groupingMode === 'group' && gradeLevels.includes(cis.gradeLevel)
        )
        .map((cis) => cis.id)
    )

    const subjectMap = new Map(subjects.map((s) => [s.id, s]))
    const curriculumItemMap = new Map(curriculumItems.map((c) => [c.id, c]))

    const map = new Map<CurriculumItem['id'], SubjectsWithTeachingGroups>()

    subjectSemesters.forEach((subjectSemester) => {
      if (
        !groupItemSemesterIds.has(
          createCurriculumItemSemesterId(subjectSemester)
        )
      ) {
        return
      }

      const subject = subjectMap.get(subjectSemester.subjectId)
      const curriculumItem = curriculumItemMap.get(
        subjectSemester.curriculumItemId
      )

      if (!subject || !curriculumItem) {
        return
      }

      const subjectEntries = map.getOrInsert(curriculumItem.id, {
        curriculumDisplayName: curriculumItem.displayName,
        curriculumItemId: curriculumItem.id,
        subjects: [],
      }).subjects

      if (subjectEntries.some((s) => s.id === subject.id)) {
        return
      }

      subjectEntries.push({
        displayName: subject.displayName,
        id: subject.id,
      })

      subjectEntries.sort((a, b) => a.displayName.localeCompare(b.displayName))
    })

    return [...map.values()]
  }, [
    curriculumItemSemesters,
    subjectSemesters,
    subjects,
    curriculumItems,
    gradeLevels,
  ])
}
