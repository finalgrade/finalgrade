import { useValueHasChanged } from '@repo/ui/hooks/use-value-has-changed.js'
import { tw } from '@repo/ui/lib/tw.js'
import { SYMBOLS } from '@repo/utils'
import { useSelector } from '@tanstack/react-store'
import { withFieldGroup } from '@/components/forms/form.jsx'
import { gradeFormOpts } from './grade-selector-table/form.js'
import { calculateAverage } from './helper.js'
import {
  useCourseGroup,
  useCourseStudents,
  useGradeScaleByGradeLevel,
} from './hooks.js'

export const GradeAverage = withFieldGroup({
  defaultValues: gradeFormOpts.defaultValues,
  render: ({ group }) => {
    const courseGroup = useCourseGroup()

    const courseStudents = useCourseStudents()

    const average = useSelector(group.store, (s) => {
      const allGrades = s.values.grades.map((g) => g.value)

      return calculateAverage(allGrades)
    })

    const valueHasChanged = useValueHasChanged(average?.asNumber)

    const gradeScale = useGradeScaleByGradeLevel({
      educationTrack: courseStudents[0]?.educationTrack ?? 'PRIMARY',
      gradeLevel: courseGroup.gradeLevels[0],
      gradeValue: average?.asNumber ?? '',
    })

    if (average === null) {
      return null
    }

    return (
      <span
        className={tw(
          'size-6 rounded-full text-base text-nowrap',
          valueHasChanged && 'animate-flash',
          gradeScale === 'good' && 'bg-green-100 text-green-500',
          gradeScale === 'average' && 'bg-yellow-100 text-yellow-500',
          gradeScale === 'poor' && 'bg-red-100 text-red-500'
        )}
      >
        {SYMBOLS.average} {average.asString.replace('.', ',')}
      </span>
    )
  },
})
