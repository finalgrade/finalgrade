import type { AverageResult } from '@repo/api/library/entites/calculation-settings/helper/calculate-average-grade.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { REPORT_GRADE_TYPE_DISPLAY_NAMES } from '@repo/api/library/entites/student-subject-semester/final-grade-type.js'
import type { StudentSubjectSemesterOutput } from '@repo/api/library/services/student-subject-semester/dto/output.js'
import { tw } from '@repo/ui/lib/tw.js'
import { getByKey, SYMBOLS } from '@repo/utils'
import { memo } from 'react'
import { PiApproximateEquals, PiTrendDown, PiTrendUp } from 'react-icons/pi'
import {
  type GradeLevelCalculationConfig,
  getGradeScale,
  useCourseParams,
} from '../../hooks.js'
import type { Trend } from '../../use-trend.jsx'
import { useStudentSubjectSemestersDialog } from '../report-grades-dialog/use-dialog.js'

const GradeTextInput = ({
  value,
  onChange,
  ...props
}: {
  value: string
  onChange?: (value: string) => void
}) => {
  return (
    <input
      className="h-8 w-10 rounded-md border border-gray-300 text-center text-sm font-semibold text-gray-700 transition-colors outline-none hover:border-gray-400 focus:border-brand-400"
      value={value || ''}
      onChange={(e) => onChange?.(e.target.value)}
      {...props}
    />
  )
}

export const CourseFinalGradeButton = memo(
  ({
    studentId,
    semesterId,
    average,
    trend,
    calculationConfig,
    reportGrade,
  }: {
    studentId: Student['id']
    semesterId: Semester['id']
    average: AverageResult | null
    trend: Trend
    calculationConfig: GradeLevelCalculationConfig | undefined
    reportGrade:
      | StudentSubjectSemesterOutput['grades']['reportGrade']
      | undefined
  }) => {
    const { subjectId, classGroupId, teachingGroupId, schoolYearId } =
      useCourseParams()

    const gradeIsTextLabel = reportGrade?.type && reportGrade.type !== 'REGULAR'

    const gradeLabel = gradeIsTextLabel
      ? getByKey(REPORT_GRADE_TYPE_DISPLAY_NAMES, reportGrade.type)
          ?.shortDisplayName
      : ''

    const gradeValue = gradeLabel || reportGrade?.value || ''

    const gradeScale = calculationConfig
      ? getGradeScale({
          bestGrade: calculationConfig.bestGrade,
          gradeValue: average?.asNumber?.toString() || '',
          worstGrade: calculationConfig.worstGrade,
        })
      : null

    const isEmpty = !gradeValue

    const valueDeviatsFromAverage =
      reportGrade?.value && average?.asNumber
        ? Math.abs(Number.parseFloat(reportGrade.value) - average?.asNumber) >
          0.5
        : false

    const averageTextColorClassName = tw(
      (gradeScale === 'good' || gradeScale === null) && 'text-green-400',
      gradeScale === 'average' && 'text-yellow-400',
      gradeScale === 'poor' && 'text-red-400'
    )

    const gradeTextColorClassName = tw(
      gradeScale === 'good' && 'text-green-500',
      gradeScale === 'average' && 'text-yellow-600',
      gradeScale === 'poor' && 'text-red-500',
      gradeScale === null && 'text-green-500'
    )

    return (
      <button
        type="button"
        onClick={() => {
          useStudentSubjectSemestersDialog.open({
            classGroupId,
            schoolYearId,
            semesterId,
            studentId,
            subjectId,
            teachingGroupId,
          })
        }}
        className={tw(
          'group relative w-full cursor-pointer rounded-md border border-transparent px-2 py-1 transition-colors',
          gradeScale === 'good' && 'bg-green-100 hover:bg-green-200',
          gradeScale === 'average' && 'bg-yellow-100 hover:bg-yellow-200',
          gradeScale === 'poor' && 'bg-red-100 hover:bg-red-200',
          gradeScale === null && 'bg-gray-100 hover:bg-gray-200'
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className={tw(gradeIsTextLabel && 'hidden')}>
            {trend === 'up' && <PiTrendUp className="text-brand-500" />}
            {trend === 'down' && <PiTrendDown className="text-red-500" />}
            {trend === 'stable' && (
              <PiApproximateEquals className="text-yellow-600" />
            )}
          </div>
          <div
            className={tw(
              'w-full text-right font-medium',
              gradeTextColorClassName
            )}
          >
            {gradeValue || SYMBOLS.none}
          </div>
        </div>
        <div
          className={tw(
            'text-right text-sm font-medium',
            averageTextColorClassName
          )}
        >
          {`${SYMBOLS.average} ${average?.asString}`}
        </div>

        {/* {valueDeviatsFromAverage && (
        <div className="absolute top-0 -right-4 flex size-4 items-center justify-center rounded-full bg-yellow-500 text-xs text-yellow-400">
          !
        </div>
      )} */}
      </button>
    )
  }
)
