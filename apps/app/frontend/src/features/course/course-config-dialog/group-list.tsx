import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createCurriculumItemSemesterId } from '@repo/api/library/entites/curriculum-item-semester/curriculum-item-semester-id.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { createTeachingGroupSuffix } from '@repo/api/library/services/teaching-groups/helper.js'
import { Button } from '@repo/ui/components/button.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { tw } from '@repo/ui/lib/tw.js'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useNavigate } from '@tanstack/react-router'
import { ToggleGroup } from 'radix-ui'
import { useEffect, useMemo } from 'react'
import { PiGear, PiPlusBold } from 'react-icons/pi'
import { first, unique } from 'remeda'
import { classGroupCollection } from '@/api/db/class-group.js'
import { curriculumItemSemesterCollection } from '@/api/db/curriculum-item-semesters.js'
import { subjectSemesterCollection } from '@/api/db/subject-semesters.js'
import { teachingGroupCollection } from '@/api/db/teaching-group.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import {
  createNewTeachingGroup,
  useEditTeachingGroupDialog,
} from '../edit-teaching-group-dialog/use-edit-teaching-group-dialog.js'
import { ButtonList } from './button-list.js'
import { useCourseConfigDialogParams } from './hooks.js'

const TeachingGroupList = () => {
  const activeSchoolYear = useActiveSchoolYear()
  const { teachingGroupId, subjectId, dialogIsOpen } =
    useCourseConfigDialogParams()

  const { data: teachingGroups } = useLiveQuery({
    query: (q) => {
      return q
        .from({ t: teachingGroupCollection })
        .where(({ t }) =>
          and(
            eq(t.schoolYearId, activeSchoolYear.schoolYearId),
            eq(t.subjectId, subjectId)
          )
        )
        .orderBy(({ t }) => t.gradeLevels?.[0], 'asc')
        .orderBy(({ t }) => t.index, 'asc')
    },
  })

  const navigate = useNavigate({
    from: '/courses/',
  })

  useEffect(() => {
    if (!dialogIsOpen) {
      return
    }

    const hasSelectedTeachingGroup = teachingGroups.some(
      (tg) => tg.id === teachingGroupId
    )

    if (teachingGroups?.length && !hasSelectedTeachingGroup) {
      navigate({
        replace: true,
        search: (prev) => ({
          ...prev,
          teachingGroupId: teachingGroups[0].id,
        }),
      })
    }
  }, [teachingGroups, teachingGroupId, navigate, dialogIsOpen])

  return (
    <>
      <div className="p-2">
        <Button
          onClick={() => {
            createNewTeachingGroup(subjectId)
          }}
          className="w-full"
        >
          neue gruppe <PiPlusBold />
        </Button>
      </div>
      <ToggleGroup.Root
        type="single"
        value={teachingGroupId?.toString() || ''}
        onValueChange={(value) => {
          if (!value) {
            return
          }

          navigate({
            replace: true,
            search: (prev) => ({
              ...prev,
              classGroupId: undefined,
              teachingGroupId: value as TeachingGroup['id'],
            }),
          })
        }}
        className="h-full space-y-2 p-2"
      >
        {teachingGroups.map((teachingGroup) => (
          <div
            key={teachingGroup.id}
            className="flex w-full items-center justify-between gap-2"
          >
            <ToggleGroup.Item
              value={teachingGroup.id}
              className={tw(
                'block w-full cursor-pointer rounded-lg p-2 text-left font-medium text-gray-700 transition-colors hover:bg-gray-100',
                'data-[state=on]:bg-gray-100 data-[state=on]:text-gray-900'
              )}
            >
              {createTeachingGroupSuffix({
                gradeLevels: teachingGroup.gradeLevels,
                teachingGroupIndex: teachingGroup.index,
              })}
            </ToggleGroup.Item>
            <IconButton
              label="Gruppe bearbeiten"
              onClick={() => {
                useEditTeachingGroupDialog.open({
                  mode: 'update',
                  subjectId: teachingGroup.subjectId,
                  teachingGroupId: teachingGroup.id,
                })
              }}
            >
              <PiGear />
            </IconButton>
          </div>
        ))}
      </ToggleGroup.Root>
    </>
  )
}

const ClassGroupList = () => {
  const activeSchoolYear = useActiveSchoolYear()
  const { classGroupId } = useCourseConfigDialogParams()

  const { data: classGroups } = useLiveQuery({
    query: (q) => {
      return q
        .from({ classGroup: classGroupCollection })
        .where(({ classGroup }) =>
          eq(classGroup.schoolYearId, activeSchoolYear.schoolYearId)
        )
        .orderBy(({ classGroup }) => classGroup.gradeLevel, 'asc')
        .orderBy(({ classGroup }) => classGroup.index, 'asc')
    },
  })

  const navigate = useNavigate({
    from: '/courses/',
  })

  useEffect(() => {
    const hasSelectedClassGroup = classGroups.some(
      (cg) => cg.id === classGroupId
    )

    if (classGroups?.length && !hasSelectedClassGroup) {
      navigate({
        replace: true,
        search: (prev) => ({
          ...prev,
          classGroupId: classGroups[0].id,
          teachingGroupId: undefined,
        }),
      })
    }
  }, [classGroups, classGroupId, navigate])

  return (
    <ButtonList.Root
      value={classGroupId?.toString() || ''}
      onValueChange={(value) => {
        if (!value) {
          return
        }

        navigate({
          replace: true,
          search: (prev) => ({
            ...prev,
            classGroupId: value as ClassGroup['id'],
          }),
        })
      }}
    >
      {classGroups.map((classGroup) => (
        <ButtonList.Item key={classGroup.id} value={classGroup.id}>
          {createClassGroupDisplayName(classGroup)}
        </ButtonList.Item>
      ))}
    </ButtonList.Root>
  )
}

export const GroupList = () => {
  const { subjectId } = useCourseConfigDialogParams()

  const { data: subjectSemesters } = useLiveQuery({
    query: (q) =>
      q
        .from({ ss: subjectSemesterCollection })
        .where(({ ss }) => eq(ss.subjectId, subjectId))
        .where(({ ss }) => eq(ss.active, true)),
  })

  const curriculumItemId = useMemo(
    () => first(subjectSemesters)?.curriculumItemId || null,
    [subjectSemesters]
  )

  const { data: curriculumItemSemesters } = useLiveQuery({
    query: (q) => {
      if (curriculumItemId === null) {
        return undefined
      }

      return q
        .from({ cis: curriculumItemSemesterCollection })
        .where(({ cis }) => eq(cis.curriculumItemId, curriculumItemId))
        .where(({ cis }) => eq(cis.active, true))
    },
  })

  const groupingModes = useMemo(() => {
    if (!curriculumItemSemesters) {
      return []
    }

    const subjectSemesterParentIds = new Set(
      subjectSemesters.map((ss) => createCurriculumItemSemesterId(ss))
    )

    return unique(
      curriculumItemSemesters
        .filter((cis) => subjectSemesterParentIds.has(cis.id))
        .map((cis) => cis.groupingMode)
    )
  }, [subjectSemesters, curriculumItemSemesters])

  const hasTeachingGroups = groupingModes.includes('group')
  const hasClassGroups = groupingModes.includes('class')

  return (
    <div className="space-y-4">
      <Render if={hasClassGroups}>
        <div>
          <ClassGroupList />
        </div>
      </Render>

      <Render if={hasTeachingGroups}>
        <div>
          <TeachingGroupList />
        </div>
      </Render>
    </div>
  )
}
