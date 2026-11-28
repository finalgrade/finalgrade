import type { Grade } from '@repo/api/library/entites/grade/grade.js'
import {
  GRADE_TYPE_DISPLAY_NAMES,
  GradeTypeSchema,
} from '@repo/api/library/entites/grade/grade-type.js'
import {
  REPORT_GRADE_TYPE_DISPLAY_NAMES,
  ReportGradeTypeSchema,
} from '@repo/api/library/entites/student-subject-semester/final-grade-type.js'
import type { StudentSubjectSemester } from '@repo/api/library/entites/student-subject-semester/student-subject-semester.js'
import type { GradeOutput } from '@repo/api/library/services/grade/dto/output.js'
import { tw } from '@repo/ui/lib/tw.js'
import { ToggleGroup } from 'radix-ui'
import type { FC } from 'react'
import { PiMinusBold, PiPlusBold } from 'react-icons/pi'
import { range } from 'remeda'
import { Focus } from '@/components/focus/index.jsx'
import type { GradeLevelCalculationConfig } from '../hooks.js'
import { GradeInput } from './grade-input.jsx'

const ToggleGroupItem: FC<ToggleGroup.ToggleGroupItemProps> = ({
  className,
  ...props
}) => {
  return (
    <ToggleGroup.Item
      className={tw(
        'flex cursor-pointer items-center justify-center rounded-md p-1 text-sm text-gray-500 ring-brand-300 outline-0 transition-colors hover:bg-white hover:text-gray-800 focus-visible:ring data-[state=on]:bg-brand-500 data-[state=on]:text-white',
        className
      )}
      {...props}
    />
  )
}

export type GradeSelectorValue = {
  gradeValue: GradeOutput['value']
  suffix: GradeOutput['suffix']
  type: Grade['type'] | StudentSubjectSemester['grades']['reportGrade']['type']
}

const getGradeRange = (bestGrade: number, worstGrade: number): number[] => {
  const minGrade = Math.min(bestGrade, worstGrade)
  const maxGrade = Math.max(bestGrade, worstGrade)

  return range(minGrade, maxGrade + 1).sort((a, b) => {
    if (bestGrade < worstGrade) {
      return a - b
    }
    return b - a
  })
}

export interface GradeSelectorProps {
  id: string
  index: number
  value: GradeSelectorValue
  onChange: (value: GradeSelectorValue) => void
  mode: 'assessment' | 'studentsubjectsemester'
  showSuffixToggle: boolean
  disabled?: boolean
  calculationConfig?: GradeLevelCalculationConfig
}

const TOGGLE_GROUP_CLASSNAME = tw(
  'size-8 cursor-pointer rounded-md bg-gray-100 ring-brand-300 outline-0 transition-colors hover:bg-gray-200 focus-visible:ring data-[state=on]:bg-brand-500 data-[state=on]:text-white'
)

const GRADE_LABEL_CLASS_NAME = tw('text-sm font-medium text-gray-700')

export const GradeSelector: FC<GradeSelectorProps> = ({
  id,
  index,
  mode,
  showSuffixToggle,
  value,
  onChange,
  disabled,
  calculationConfig,
}) => {
  const gradeRange = getGradeRange(
    calculationConfig?.bestGrade ?? 1,
    calculationConfig?.worstGrade ?? 6
  )

  return (
    <div className="flex items-center gap-10">
      <div className="flex gap-2">
        <Focus.Field x={0} y={index} id={id}>
          <GradeInput
            id={id}
            value={value.gradeValue}
            onChange={(nextValue) =>
              onChange?.({ ...value, gradeValue: nextValue, type: 'REGULAR' })
            }
            onKeyDown={(e) => {
              if (!value.gradeValue) {
                return
              }

              if (e.key === '+' || e.key === '-') {
                onChange({
                  ...value,
                  suffix: value.suffix === e.key ? null : e.key,
                })
                e.preventDefault()
              }
            }}
            disabled={disabled}
          />
        </Focus.Field>
        {mode === 'assessment' && showSuffixToggle && (
          <ToggleGroup.Root
            type="single"
            value={value.suffix || ''}
            onValueChange={(val) => {
              onChange({
                ...value,
                suffix: (val as GradeOutput['suffix']) || null,
              })
            }}
            className="flex gap-1 rounded-md border border-gray-200 bg-gray-50 p-1"
            disabled={disabled}
          >
            <ToggleGroupItem value={'+' satisfies GradeOutput['suffix']}>
              <PiPlusBold />
            </ToggleGroupItem>
            <ToggleGroupItem value={'-' satisfies GradeOutput['suffix']}>
              <PiMinusBold />
            </ToggleGroupItem>
          </ToggleGroup.Root>
        )}
      </div>
      <ToggleGroup.Root
        type="single"
        className="flex gap-3"
        value={value.gradeValue}
        onValueChange={(val) => {
          onChange({
            gradeValue: val || '',
            suffix: null,
            type: 'REGULAR',
          })
        }}
        disabled={disabled}
      >
        {gradeRange.map((grade) => {
          const gradeString = grade.toString()

          return (
            <ToggleGroup.Item
              key={gradeString}
              value={gradeString}
              className={TOGGLE_GROUP_CLASSNAME}
            >
              {grade}
            </ToggleGroup.Item>
          )
        })}
      </ToggleGroup.Root>
      <ToggleGroup.Root
        type="single"
        className="flex gap-3"
        value={value.type}
        onValueChange={(val) => {
          onChange({
            gradeValue: '',
            suffix: null,
            type:
              mode === 'assessment'
                ? GradeTypeSchema.decode((val as any) || 'REGULAR')
                : ReportGradeTypeSchema.decode((val as any) || 'REGULAR'),
          })
        }}
        disabled={disabled}
      >
        {Object.entries(
          mode === 'assessment'
            ? GRADE_TYPE_DISPLAY_NAMES
            : REPORT_GRADE_TYPE_DISPLAY_NAMES
        ).map(([key, label]) => {
          return (
            <ToggleGroup.Item
              key={key}
              value={key}
              className={tw(
                TOGGLE_GROUP_CLASSNAME,
                'w-auto px-2',
                GRADE_LABEL_CLASS_NAME
              )}
            >
              {label.displayName}
            </ToggleGroup.Item>
          )
        })}
      </ToggleGroup.Root>
    </div>
  )
}
