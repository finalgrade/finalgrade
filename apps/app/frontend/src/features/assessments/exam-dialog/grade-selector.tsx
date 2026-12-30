import type { Student } from '@repo/api/library/entites/student/student.js'
import {
  STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS,
  type StudentSubjectSemesterGrades,
} from '@repo/api/library/entites/student-subject-semester/grades.js'
import { Tooltip } from '@repo/ui/components/tooltip.jsx'
import { mergeDefaults } from '@repo/utils'
import { useSelector } from '@tanstack/react-store'
import { produce } from 'immer'
import { type FC, useCallback } from 'react'
import { Focus } from '@/components/focus/index.js'
import { withFieldGroup } from '@/components/forms/form.js'
import { GradeInput } from '../grade-selector-table/grade-input.js'
import { examFormOpts } from './form.js'

const Cell: FC<{
  children: React.ReactNode
  label: string
}> = ({ children, label }) => {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger>{children}</Tooltip.Trigger>
      <Tooltip.Content>{label}</Tooltip.Content>
    </Tooltip.Root>
  )
}

export const ExamGradeSelector = withFieldGroup({
  defaultValues: examFormOpts.defaultValues,
  props: {} as {
    studentId: Student['id']
    studentIndex: number
  },
  render: ({ studentId, studentIndex, group }) => {
    const studentGradesValue = useSelector(
      group.store,
      useCallback(
        (s) => s.values.grades.find((g) => g.studentId === studentId),
        [studentId]
      )
    )

    const handleGradeChange = (
      nextValue: Partial<StudentSubjectSemesterGrades['exam']>
    ) => {
      const nextGrades = mergeDefaults(
        STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS.exam,
        studentGradesValue?.grades,
        nextValue
      )

      group.setFieldValue('grades', (prev) => {
        return produce(prev, (draft) => {
          const gradeIndex = draft.findIndex((g) => g.studentId === studentId)

          if (gradeIndex === -1) {
            draft.push({
              grades: nextGrades,
              studentId,
            })
          } else {
            draft[gradeIndex].grades = nextGrades
          }
        })
      })
    }

    return (
      <div className="flex gap-4">
        <Cell label="Vornote">
          <Focus.Field x={0} y={studentIndex} id={`${studentId}-yearlyGrade`}>
            <GradeInput
              value={studentGradesValue?.grades?.yearlyGrade.value ?? ''}
              onChange={(nextValue) => {
                handleGradeChange({
                  yearlyGrade: {
                    value: nextValue,
                  },
                })
              }}
            />
          </Focus.Field>
        </Cell>
        <Cell label="Schriftliche Prüfung">
          <Focus.Field x={1} y={studentIndex} id={`${studentId}-writtenExam`}>
            <GradeInput
              value={studentGradesValue?.grades?.writtenExam.value ?? ''}
              onChange={(nextValue) => {
                handleGradeChange({
                  writtenExam: {
                    value: nextValue,
                  },
                })
              }}
            />
          </Focus.Field>
        </Cell>
        <Cell label="Mündliche Prüfung">
          <Focus.Field x={2} y={studentIndex} id={`${studentId}-oralExam`}>
            <GradeInput
              value={studentGradesValue?.grades?.oralExam.value ?? ''}
              onChange={(nextValue) => {
                handleGradeChange({
                  oralExam: {
                    value: nextValue,
                  },
                })
              }}
            />
          </Focus.Field>
        </Cell>
        <Cell label="Abschlussnote">
          <Focus.Field x={3} y={studentIndex} id={`${studentId}-finalGrade`}>
            <GradeInput
              value={studentGradesValue?.grades?.finalGrade.value ?? ''}
              onChange={(nextValue) => {
                handleGradeChange({
                  finalGrade: {
                    value: nextValue,
                  },
                })
              }}
            />
          </Focus.Field>
        </Cell>
      </div>
    )
  },
})
