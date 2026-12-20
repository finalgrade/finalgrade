import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { type FC, useMemo } from 'react'
import { useActiveSchoolYear, useClassGroups } from '@/api/queries.js'
import { useClassGroupHighestEducationTrack } from '@/api/use-education-track.js'
import { useSemesterSelection } from '../hooks.js'
import {
  type SemesterAssignmentPickerOption,
  SemesterAssignmentUi,
} from '../semester-assignment-ui.jsx'
import type { SemesterPickerValue } from '../types.js'

const useClassGroupPickerOptions = () => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: classGroups = [] } = useClassGroups(
    activeSchoolYear.schoolYearId
  )

  const classGroupPickerOptions = useMemo<SemesterAssignmentPickerOption[]>(
    () =>
      classGroups.map((classGroup) => ({
        description: '',
        label: createClassGroupDisplayName(classGroup),
        value: classGroup.id,
      })),
    [classGroups]
  )

  return classGroupPickerOptions
}

const ClassGroupInfo = ({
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

export interface ClassGroupsPerSemesterSelectorProps {
  value: SemesterPickerValue<ClassGroup['id']>[]
  onChange: (value: SemesterPickerValue<ClassGroup['id']>[]) => void
}

export const ClassGroupsPerSemesterSelector: FC<
  ClassGroupsPerSemesterSelectorProps
> = ({ value, onChange }) => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: classGroups = [] } = useClassGroups(
    activeSchoolYear.schoolYearId
  )

  const classGroupHighestEducationTrack = useClassGroupHighestEducationTrack(
    activeSchoolYear.schoolYearId
  )

  const classGroupPickerOptions = useClassGroupPickerOptions()

  const classGroupPickerOptionsById = useMemo(
    () =>
      new Map(classGroupPickerOptions.map((option) => [option.value, option])),
    [classGroupPickerOptions]
  )

  const { handleChange, handleRemove, handleSelect } = useSemesterSelection({
    onChange,
    value,
  })

  return (
    <SemesterAssignmentUi.Root>
      <SemesterAssignmentUi.Header>
        <SemesterAssignmentUi.Picker
          options={classGroupPickerOptions}
          label="Klasse auswählen"
          value={value.map((e) => e.id)}
          onSelect={(next) => {
            handleSelect(next as ClassGroup['id'][])
          }}
        />

        <SemesterAssignmentUi.ClearButton onChange={onChange} values={value} />
      </SemesterAssignmentUi.Header>

      <SemesterAssignmentUi.Items>
        {value.map(({ id, semesterIds }, index) => {
          const classGroup = classGroups.find((cg) => cg.id === id)

          const educationTrack =
            classGroupHighestEducationTrack.get(id) || 'GYMNASIAL'

          return (
            <SemesterAssignmentUi.Item
              key={id}
              index={index}
              schoolYearId={activeSchoolYear.schoolYearId}
              gradeLevelOfSemester={
                (classGroup?.gradeLevel ?? 0) as unknown as GradeLevel
              }
              selectedSemesters={semesterIds}
              onChangeSemesters={(newSemesters) => {
                handleChange(id, newSemesters)
              }}
              onDelete={() => {
                handleRemove(id)
              }}
              educationTrack={educationTrack}
            >
              <ClassGroupInfo option={classGroupPickerOptionsById.get(id)} />
            </SemesterAssignmentUi.Item>
          )
        })}
      </SemesterAssignmentUi.Items>
    </SemesterAssignmentUi.Root>
  )
}
