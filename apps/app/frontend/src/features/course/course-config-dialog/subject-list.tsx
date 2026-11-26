import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import { eq, groupKeys, useLiveQuery } from '@tanstack/react-db'
import { useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { subjectSemesterCollection } from '@/api/db/subject-semesters.js'
import { subjectCollection } from '@/api/db/subjects.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import { ButtonList } from './button-list.js'
import { useCourseConfigDialogParams } from './hooks.js'

export const SubjectList = () => {
  const activeSchoolYear = useActiveSchoolYear()

  const { subjectId, dialogIsOpen } = useCourseConfigDialogParams()

  const { data: subjects } = useLiveQuery({
    query: (q) =>
      q
        .from({ ss: subjectSemesterCollection })
        .innerJoin(
          {
            s: subjectCollection,
          },
          ({ s, ss }) => eq(ss.subjectId, s.id)
        )
        .where(({ ss }) => eq(ss.schoolYearId, activeSchoolYear.schoolYearId))
        .where(({ ss }) => eq(ss.active, true))
        .groupBy(groupKeys(({ s }) => s.id))
        .groupBy(groupKeys(({ s }) => s.displayName))
        .orderBy(({ s }) => s.displayName, 'asc')
        .select(({ s }) => ({
          subjectDisplayName: s.displayName,
          subjectId: s.id,
        })),
  })

  const navigate = useNavigate({
    from: '/courses/',
  })

  useEffect(() => {
    if (!dialogIsOpen) {
      return
    }

    const hasSubjectId = subjects.some((tg) => tg.subjectId === subjectId)

    if (subjects?.length && !hasSubjectId) {
      navigate({
        replace: true,
        search: (prev) => ({
          ...prev,
          subjectId: subjects[0].subjectId,
        }),
      })
    }
  }, [subjects, subjectId, dialogIsOpen, navigate])

  return (
    <ButtonList.Root
      value={subjectId}
      onValueChange={(value) => {
        if (!value) {
          return
        }

        navigate({
          replace: true,
          search: (prev) => {
            const nextClassGroupId = prev.classGroupId
            const nextTeachingGroupId = nextClassGroupId
              ? undefined
              : prev.teachingGroupId

            return {
              ...prev,
              classGroupId: nextClassGroupId,
              subjectId: value as Subject['id'],
              teachingGroupId: nextTeachingGroupId,
            }
          },
        })
      }}
    >
      {subjects
        .sort((a, b) =>
          a.subjectDisplayName.localeCompare(b.subjectDisplayName)
        )
        .map((subject) => (
          <ButtonList.Item key={subject.subjectId} value={subject.subjectId}>
            {subject.subjectDisplayName}
          </ButtonList.Item>
        ))}
    </ButtonList.Root>
  )
}
