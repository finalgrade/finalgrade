import type { Student } from '@repo/api/library/entites/student/student.js'
import { useSelector } from '@tanstack/react-store'
import { produce } from 'immer'
import { useCallback } from 'react'
import { withFieldGroup } from '@/components/forms/form.jsx'
import type { GradeLevelCalculationConfig } from '../hooks.js'
import { type GradeFormFields, gradeFormOpts } from './form.js'
import { GradeSelector, type GradeSelectorProps } from './grade-selector.jsx'

export const createGradeSelectorId = (studentId: Student['id']): string => {
  return `grade-selector-${studentId}`
}

export const StudentGradeSelector = withFieldGroup({
  defaultValues: gradeFormOpts.defaultValues,
  props: {} as {
    studentId: Student['id']
    studentIndex: number
    mode: GradeSelectorProps['mode']
    showSuffixToggle: GradeSelectorProps['showSuffixToggle']
    calculationConfig?: GradeLevelCalculationConfig
    disabled?: boolean
  },
  render: ({
    studentId,
    studentIndex,
    group,
    mode,
    showSuffixToggle,
    disabled,
    calculationConfig,
  }) => {
    const grade = useSelector(
      group.store,
      useCallback(
        (s) => s.values.grades.find((g) => g.studentId === studentId),
        [studentId]
      )
    )

    return (
      <GradeSelector
        id={createGradeSelectorId(studentId)}
        index={studentIndex}
        calculationConfig={calculationConfig}
        mode={mode}
        showSuffixToggle={showSuffixToggle}
        disabled={disabled}
        value={{
          gradeValue: grade?.value || '',
          suffix: grade?.suffix || null,
          type: grade?.type || 'REGULAR',
        }}
        onChange={(value) => {
          const nextValue: GradeFormFields['grades'][number] = {
            isNew: grade?.isNew ?? true,
            studentId,
            suffix: value.suffix,
            type: value.type,
            value: value.gradeValue,
          }

          group.setFieldValue('grades', (prev) => {
            return produce(prev, (draft) => {
              const gradeIndex = draft.findIndex(
                (g) => g.studentId === studentId
              )

              if (gradeIndex === -1) {
                draft.push(nextValue)
              } else {
                draft[gradeIndex] = nextValue
              }
            })
          })
        }}
      />
    )
  },
})
