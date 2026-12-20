import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { type FC, useMemo } from 'react'
import { classGroupCollection } from '@/api/db/class-group.js'
import { studentCollection } from '@/api/db/student.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import {
  type SemesterAssignmentPickerOption,
  SemesterAssignmentUi,
} from '@/components/semester-assignment/semester-assignment-ui.jsx'
import { formatDate } from '@/lib/date.js'
import { useSemesterSelection } from '../hooks.js'
import type { SemesterPickerValue } from '../types.js'

// Raw student rows (unfiltered) fetched once; both the picker list and the
// selected-row labels derive from this single query instead of re-running it per row.
const useStudentRows = () => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: students = [] } = useLiveQuery({
    query: (q) => {
      const studentSemesterSubQuery = q
        .from({ studentSemester: studentSemesterCollection })
        .innerJoin(
          {
            cg: classGroupCollection,
          },
          ({ studentSemester, cg }) => eq(studentSemester.classGroupId, cg.id)
        )
        .where(({ studentSemester }) =>
          and(
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId),
            eq(studentSemester.semesterId, activeSchoolYear.semesterId)
          )
        )

      return q
        .from({ student: studentCollection })
        .leftJoin(
          {
            studentSemester: studentSemesterSubQuery,
          },
          ({ student, studentSemester }) =>
            eq(student.id, studentSemester.studentSemester.studentId)
        )
        .orderBy(({ student }) => student.lastName, 'asc')
        .orderBy(({ student }) => student.firstName, 'asc')
    },
  })

  return students
}

const toStudentPickerOption = (
  student: ReturnType<typeof useStudentRows>[number]
): SemesterAssignmentPickerOption => {
  const birthDate = student.student.dateOfBirth
    ? formatDate(new Date(student.student.dateOfBirth))
    : null

  const classGroupDisplayName = student.studentSemester?.cg
    ? createClassGroupDisplayName(student.studentSemester.cg)
    : null

  return {
    description: [birthDate, classGroupDisplayName].filter(Boolean).join(' | '),
    label: `${student.student.firstName} ${student.student.lastName}`,
    value: student.student.id,
  }
}

const StudentInfo: FC<{
  option?: SemesterAssignmentPickerOption
}> = ({ option }) => {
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

export interface StudentsPerSemesterSelectorProps {
  gradeLevels: GradeLevel[]
  value: SemesterPickerValue<Student['id']>[]
  onChange: (value: SemesterPickerValue<Student['id']>[]) => void
}

export const StudentsPerSemesterSelector: FC<
  StudentsPerSemesterSelectorProps
> = ({ value, onChange, gradeLevels }) => {
  const activeSchoolYear = useActiveSchoolYear()

  const students = useStudentRows()

  const studentOptionsById = useMemo(() => {
    const map = new Map<Student['id'], SemesterAssignmentPickerOption>()
    students.forEach((student) => {
      map.set(student.student.id, toStudentPickerOption(student))
    })
    return map
  }, [students])

  const studentPickerOptions = useMemo(() => {
    return students
      .filter((student) => {
        if (!gradeLevels.length) {
          return true
        }

        const studentGradeLevel = student.studentSemester?.cg?.gradeLevel

        if (!studentGradeLevel) {
          return true
        }

        return gradeLevels.includes(studentGradeLevel)
      })
      .map(toStudentPickerOption)
  }, [students, gradeLevels])

  const studentEducationTrackMap = useMemo(() => {
    const map = new Map<Student['id'], EducationTrack>()

    students.forEach((student) => {
      const educationTrack =
        student.studentSemester?.studentSemester.config.educationTrack
      if (educationTrack) {
        map.set(student.student.id, educationTrack)
      }
    })
    return map
  }, [students])

  const { handleChange, handleRemove, handleSelect } = useSemesterSelection({
    onChange,
    value,
  })

  return (
    <SemesterAssignmentUi.Root>
      <SemesterAssignmentUi.Header>
        <SemesterAssignmentUi.Picker
          options={studentPickerOptions}
          label="Schüler auswählen"
          value={value.map((d) => d.id)}
          onSelect={(next) => {
            const nextStudentIds = next as Student['id'][]

            handleSelect(nextStudentIds)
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
              gradeLevelOfSemester={gradeLevels[0]}
              selectedSemesters={semesterIds}
              onChangeSemesters={(newSemesters) => {
                handleChange(id, newSemesters)
              }}
              onDelete={() => {
                handleRemove(id)
              }}
              educationTrack={studentEducationTrackMap.get(id) || 'PRIMARY'}
            >
              <StudentInfo option={studentOptionsById.get(id)} />
            </SemesterAssignmentUi.Item>
          )
        })}
      </SemesterAssignmentUi.Items>
    </SemesterAssignmentUi.Root>
  )
}
