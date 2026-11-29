import type { Assessment } from '@repo/api/library/entites/assessment/assessment.js'
import { GRADE_TYPE_DISPLAY_NAMES } from '@repo/api/library/entites/grade/grade-value.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { GradeOutput } from '@repo/api/library/services/grade/dto/output.js'
import { tw } from '@repo/ui/lib/tw.js'
import { memo } from 'react'
import { PiMinusBold, PiPlusBold } from 'react-icons/pi'
import { useAssessmentGradesDialog } from '../../assessments-grades-dialog/use-assessment-dialog.js'
import { type GradeLevelCalculationConfig, getGradeScale } from '../../hooks.js'

export const GradeButton = memo(
  ({
    studentId,
    assessmentId,
    grade,
    calculationConfig,
    disabled = false,
  }: {
    studentId: Student['id']
    assessmentId: Assessment['id']
    grade: GradeOutput | undefined
    calculationConfig: GradeLevelCalculationConfig | undefined
    disabled?: boolean
  }) => {
    const gradeValue = grade?.value.type === 'REGULAR' ? grade.value.value : ''

    const showSuffix = calculationConfig?.allowSuffixes ?? false
    const gradeScale = calculationConfig
      ? getGradeScale({
          bestGrade: calculationConfig.bestGrade,
          gradeValue,
          worstGrade: calculationConfig.worstGrade,
        })
      : null

    const gradeLabel =
      grade?.value.type && grade.value.type !== 'REGULAR'
        ? GRADE_TYPE_DISPLAY_NAMES[grade.value.type].shortDisplayName
        : ''

    const gradeDisplayValue = gradeLabel || gradeValue

    const gradeSuffix =
      grade?.value.type === 'REGULAR' ? grade.value.suffix : null

    const isEmpty = !gradeDisplayValue

    return (
      <button
        type="button"
        onClick={() => {
          useAssessmentGradesDialog.open({
            assessmentId,
            studentId,
          })
        }}
        className={tw(
          'group size-6 cursor-pointer rounded-sm bg-gray-100 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-200',
          isEmpty && 'hover:bg-gray-200',
          !disabled && [
            gradeScale === 'good' &&
              'text-white bg-green-400 hover:bg-green-300',
            gradeScale === 'average' &&
              'text-white bg-yellow-500 hover:bg-yellow-400',
            gradeScale === 'poor' && 'text-white bg-rose-500 hover:bg-rose-400',
          ],
          disabled && 'cursor-default opacity-50'
        )}
        disabled={disabled}
      >
        {!isEmpty && (
          <div className="relative">
            {showSuffix && gradeSuffix && (
              <span
                className={tw(
                  'absolute -top-2.5 -right-2.5 flex size-4 items-center justify-center rounded-full border bg-white text-[8px] font-medium',
                  gradeScale === 'good' && 'border-green-300 text-green-400',
                  gradeScale === 'average' && 'border-amber-300 text-amber-400',
                  gradeScale === 'poor' && 'border-rose-300 text-rose-400'
                  //gradeSuffix === '+' ? 'text-white' : 'text-white'
                )}
              >
                {gradeSuffix === '+' ? <PiPlusBold /> : <PiMinusBold />}
              </span>
            )}
            <span
              className={tw(
                // gradeScale === 'good' && 'text-green-500',
                // gradeScale === 'average' && 'text-yellow-500',
                // gradeScale === 'poor' && 'text-red-500',
                !disabled && ''
              )}
            >
              {gradeDisplayValue}
            </span>
          </div>
        )}
      </button>
    )
  }
)
