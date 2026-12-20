import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import type { SubjectOutput } from '@repo/api/library/services/subjects/dto/output.js'
import { type FC, useMemo } from 'react'
import { take } from 'remeda'
import { useActiveSchoolYear, useSubjects, useTeachers } from '@/api/queries.js'
import { useSemesterSelection } from '../hooks.js'
import {
  type SemesterAssignmentPickerOption,
  SemesterAssignmentUi,
} from '../semester-assignment-ui.jsx'
import type { SemesterPickerValue } from '../types.js'

const useTeacherPickerOptions = () => {
  const { data: teachers = [] } = useTeachers()

  const { data: subjects } = useSubjects()

  const subjectMap = useMemo(() => {
    const map = new Map<SubjectOutput['id'], string>()
    subjects?.forEach((subject) => {
      map.set(subject.subject.id, subject.subject.displayName)
    })
    return map
  }, [subjects])

  const teacherPickerOptions = useMemo<SemesterAssignmentPickerOption[]>(
    () =>
      teachers.map((t) => ({
        description: take(t.subjectIds, 3)
          .map((subjectId) => subjectMap.get(subjectId))
          .filter(Boolean)
          .join(', '),
        label: `${t.firstName} ${t.lastName}`,
        value: t.id,
      })),
    [teachers, subjectMap]
  )

  return teacherPickerOptions
}

const TeacherInfo = ({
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

export interface TeacherPerSemesterSelectorProps {
  value: SemesterPickerValue<Teacher['id']>[]
  onChange: (value: SemesterPickerValue<Teacher['id']>[]) => void
  gradeLevelofSemester: GradeLevel
}

export const TeacherPerSemesterSelector: FC<
  TeacherPerSemesterSelectorProps
> = ({ value, onChange, gradeLevelofSemester }) => {
  const activeSchoolYear = useActiveSchoolYear()

  const teacherPickerOptions = useTeacherPickerOptions()

  const teacherPickerOptionsById = useMemo(
    () => new Map(teacherPickerOptions.map((option) => [option.value, option])),
    [teacherPickerOptions]
  )

  const { handleChange, handleRemove, handleSelect } = useSemesterSelection({
    onChange,
    value,
  })

  return (
    <SemesterAssignmentUi.Root>
      <SemesterAssignmentUi.Header>
        <SemesterAssignmentUi.Picker
          options={teacherPickerOptions}
          label="Lehrer auswählen"
          value={value.map((e) => e.id)}
          onSelect={(next) => {
            handleSelect(next as Teacher['id'][])
          }}
        />
        <SemesterAssignmentUi.ClearButton onChange={onChange} values={value} />
      </SemesterAssignmentUi.Header>

      <SemesterAssignmentUi.Items>
        {value.map(({ id, semesterIds }, index) => {
          return (
            <SemesterAssignmentUi.Item
              key={id}
              index={index}
              schoolYearId={activeSchoolYear.schoolYearId}
              gradeLevelOfSemester={gradeLevelofSemester}
              selectedSemesters={semesterIds}
              onChangeSemesters={(newSemesters) => {
                handleChange(id, newSemesters)
              }}
              onDelete={() => {
                handleRemove(id)
              }}
              educationTrack='PRIMARY'
            >
              <TeacherInfo option={teacherPickerOptionsById.get(id)} />
            </SemesterAssignmentUi.Item>
          )
        })}
      </SemesterAssignmentUi.Items>
    </SemesterAssignmentUi.Root>
  )
}
