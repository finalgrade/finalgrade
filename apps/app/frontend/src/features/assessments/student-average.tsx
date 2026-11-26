import type { AverageResult } from '@repo/api/library/entites/calculation-settings/helper/calculate-average-grade.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { Badge } from '@repo/ui/components/badge.jsx'
import { useValueHasChanged } from '@repo/ui/hooks/use-value-has-changed.js'
import { tw } from '@repo/ui/lib/tw.js'
import { SYMBOLS } from '@repo/utils'
import type { FC } from 'react'
import type { AssessmentOverride } from './helper/calculate-average.js'
import { useAverage } from './use-average.js'

export const StudentAverage: FC<{
  studentId: Student['id']
  semesterId: Semester['id']
  assessmentOverride?: AssessmentOverride
}> = ({ studentId, semesterId, assessmentOverride }) => {
  const average = useAverage({ assessmentOverride, semesterId, studentId })

  return <StudentAverageBadge average={average} />
}

export const StudentAverageBadge: FC<{ average: AverageResult }> = ({
  average,
}) => {
  const valueHasChanged = useValueHasChanged(average.asNumber)

  return (
    <Badge
      className={tw(
        'font-mono transition-transform',
        valueHasChanged && 'animate-flash'
      )}
    >
      <span className="text-brand-400">{SYMBOLS.average}</span>{' '}
      {average.asString.replace('.', ',')}
    </Badge>
  )
}
