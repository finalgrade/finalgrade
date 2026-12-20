import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { createTeachingGroupDisplayName } from '@repo/api/library/services/teaching-groups/helper.js'
import { type FC, useMemo } from 'react'
import { useActiveSchoolYear, useTeachingGroups } from '@/api/queries.js'
import { useSemesterSelection } from '../hooks.js'
import {
  type SemesterAssignmentPickerOption,
  SemesterAssignmentUi,
} from '../semester-assignment-ui.jsx'
import type { SemesterPickerValue } from '../types.js'

const useTeachingGroupPickerOptions = (gradeLevels: GradeLevel[]) => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: teachingGroups = [] } = useTeachingGroups(
    activeSchoolYear.schoolYearId
  )

  const teachingGroupPickerOptions = useMemo<SemesterAssignmentPickerOption[]>(
    () =>
      teachingGroups
        .filter((tg) => {
          if (!gradeLevels.length) {
            return true
          }
          return tg.teachingGroup.gradeLevels.some((gl) =>
            gradeLevels.includes(gl)
          )
        })
        .map(({ teachingGroup, subject }) => ({
          description: '',
          label: createTeachingGroupDisplayName({
            gradeLevels: teachingGroup.gradeLevels,
            subjectDisplayName: subject.displayName,
            teachingGroupIndex: teachingGroup.index,
          }),
          value: teachingGroup.id,
        })),
    [teachingGroups, gradeLevels]
  )

  return teachingGroupPickerOptions
}

const TeachingGroupInfo = ({
  option,
}: {
  option?: SemesterAssignmentPickerOption
}) => {
  return (
    <>
      <SemesterAssignmentUi.ItemLabel>
        {option?.label ?? ''}
      </SemesterAssignmentUi.ItemLabel>
      <SemesterAssignmentUi.ItemDescription>
        {option?.description ?? ''}
      </SemesterAssignmentUi.ItemDescription>
    </>
  )
}

export interface TeachingGroupsPerSemesterSelectorProps {
  value: SemesterPickerValue<TeachingGroup['id']>[]
  onChange: (value: SemesterPickerValue<TeachingGroup['id']>[]) => void
  gradeLevels: GradeLevel[]
}

export const TeachingGroupsPerSemesterSelector: FC<
  TeachingGroupsPerSemesterSelectorProps
> = ({ value, onChange, gradeLevels }) => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: teachingGroups = [] } = useTeachingGroups(
    activeSchoolYear.schoolYearId
  )
  const teachingGroupPickerOptions = useTeachingGroupPickerOptions(gradeLevels)

  const teachingGroupPickerOptionsById = useMemo(
    () =>
      new Map(
        teachingGroupPickerOptions.map((option) => [option.value, option])
      ),
    [teachingGroupPickerOptions]
  )

  const { handleChange, handleRemove, handleSelect } = useSemesterSelection({
    onChange,
    value,
  })

  return (
    <SemesterAssignmentUi.Root>
      <SemesterAssignmentUi.Header>
        <SemesterAssignmentUi.Picker
          options={teachingGroupPickerOptions}
          label="Klasse auswählen"
          value={value.map((e) => e.id)}
          onSelect={(next) => {
            handleSelect(next as TeachingGroup['id'][])
          }}
        />

        <SemesterAssignmentUi.ClearButton onChange={onChange} values={value} />
      </SemesterAssignmentUi.Header>

      <SemesterAssignmentUi.Items>
        {value.map(({ id, semesterIds }, index) => {
          const teachingGroup = teachingGroups.find(
            (cg) => cg.teachingGroup.id === id
          )?.teachingGroup

          const highestGradeLevel = teachingGroup?.gradeLevels ? Math.max(...teachingGroup.gradeLevels) : 0

          return (
            <SemesterAssignmentUi.Item
              key={id}
              index={index}
              schoolYearId={activeSchoolYear.schoolYearId}
              gradeLevelOfSemester={
                (highestGradeLevel) as unknown as GradeLevel
              }
              selectedSemesters={semesterIds}
              onChangeSemesters={(newSemesters) => {
                handleChange(id, newSemesters)
              }}
              onDelete={() => {
                handleRemove(id)
              }}
              educationTrack='PRIMARY' // todo
            >
              <TeachingGroupInfo
                option={teachingGroupPickerOptionsById.get(id)}
              />
            </SemesterAssignmentUi.Item>
          )
        })}
      </SemesterAssignmentUi.Items>
    </SemesterAssignmentUi.Root>
  )
}
