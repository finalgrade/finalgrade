import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import {
  GRADUATION_TYPE_DISPLAY_NAME_MAP,
  GraduationTypeSchema,
} from '@repo/api/library/entites/student-exam/graduation-type.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Tooltip } from '@repo/ui/components/tooltip.jsx'
import { useSelector } from '@tanstack/react-store'
import { produce } from 'immer'
import { type FC, useCallback } from 'react'
import { Focus } from '@/components/focus/index.js'
import { withFieldGroup } from '@/components/forms/form.js'
import { GradeInput } from '../grade-selector-table/grade-input.jsx'
import { createGradeSelectorId } from '../grade-selector-table/student-grade-selector.jsx'
import {
  type ExamGradeRow,
  type ExamWithSubjects,
  examFormOpts,
  getDefaultExamRow,
  getExamRow,
} from './form.js'

const Cell: FC<{ children: React.ReactNode; label: string }> = ({
  children,
  label,
}) => (
  <Tooltip.Root>
    <Tooltip.Trigger>{children}</Tooltip.Trigger>
    <Tooltip.Content>{label}</Tooltip.Content>
  </Tooltip.Root>
)

export const ExamGradeSelector = withFieldGroup({
  defaultValues: examFormOpts.defaultValues,
  props: {} as {
    studentId: Student['id']
    studentIndex: number
    subjectId: Subject['id']
    exams: ExamWithSubjects[]
    educationTrack: EducationTrack | null
    gradeLevel: number
  },
  render: ({
    studentId,
    studentIndex,
    subjectId,
    exams,
    educationTrack,
    gradeLevel,
    group,
  }) => {
    const storedRow = useSelector(
      group.store,
      useCallback(
        (s) => s.values.grades.find((g) => g.studentId === studentId),
        [studentId]
      )
    )
    const row =
      storedRow ??
      getDefaultExamRow(
        {
          classGroup: { gradeLevel },
          educationTrack,
          id: studentId,
        },
        exams,
        subjectId
      )

    const update = (changes: Partial<ExamGradeRow>) => {
      group.setFieldValue('grades', (previous) =>
        produce(previous, (draft) => {
          const entry = draft.find((item) => item.studentId === studentId)
          if (entry) {
            Object.assign(entry, changes, { dirty: true })
          } else {
            draft.push({ ...row, ...changes, dirty: true })
          }
        })
      )
    }

    return (
      <div className="flex items-center gap-4">
        <select
          aria-label="Angestrebter Abschluss"
          className="w-52 rounded-md border border-gray-300 p-2 text-sm"
          value={row?.graduationType ?? ''}
          onChange={(event) => {
            const selected = GraduationTypeSchema.parse(event.target.value)
            const target = exams.find(
              (exam) =>
                exam.studentId === studentId &&
                exam.attempt === 1 &&
                exam.graduationType === selected &&
                exam.subjects.some((subject) => subject.subjectId === subjectId)
            )
            if (target && row.dirty && target.id !== row.examId) {
              showAlertDialog({
                confirmText: 'wechseln',
                description:
                  'Die ungespeicherten Änderungen für diesen Schüler werden verworfen.',
                onConfirm: () =>
                  update(getExamRow(studentId, selected, target, subjectId)),
                title: 'Abschluss wechseln?',
              })
            } else {
              update(
                target
                  ? getExamRow(studentId, selected, target, subjectId)
                  : { graduationType: selected }
              )
            }
          }}
        >
          <option value="" disabled>
            Abschluss auswählen
          </option>
          {GraduationTypeSchema.options.map((type) => (
            <option key={type} value={type}>
              {GRADUATION_TYPE_DISPLAY_NAME_MAP[type]}
            </option>
          ))}
        </select>
        {(
          [
            ['yearlyGrade', 'Vornote'],
            ['writtenExam', 'Schriftliche Prüfung'],
            ['oralExam', 'Mündliche Prüfung'],
            ['finalGrade', 'Abschlussnote'],
          ] as const
        ).map(([field, label], index) => (
          <Cell key={field} label={label}>
            <Focus.Field
              x={index}
              y={studentIndex}
              id={`${studentId}-${field}`}
            >
              <GradeInput
                id={index === 0 ? createGradeSelectorId(studentId) : undefined}
                value={row?.[field] ?? ''}
                onChange={(value) => update({ [field]: value })}
              />
            </Focus.Field>
          </Cell>
        ))}
      </div>
    )
  },
})
