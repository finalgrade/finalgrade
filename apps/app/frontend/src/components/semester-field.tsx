import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import { getSemesterOfGradeLevel } from '@repo/api/library/entites/semester/helper/get-by-gradelevel.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'
import { useActiveSchoolYear } from '@/api/queries.js'

const thClassName = tw('pb-2 text-left text-sm font-medium text-gray-500')

const Root: FC<{
  children?: ReactNode
  className?: string
  gradeLevel: GradeLevel
  educationTrack: EducationTrack
}> = ({ children, className, gradeLevel, educationTrack, ...props }) => {
  const activeSchoolYear = useActiveSchoolYear()

  return (
    <table className={tw('', className)} {...props}>
      <thead>
        <tr>
          <th className={tw(thClassName, 'sr-only')}>Beschreibung</th>
          {activeSchoolYear?.semesters.map((semester) => {
            const gradeLevelSemester = getSemesterOfGradeLevel({
              educationTrack,
              gradeLevel,
              semester,
            })

            return (
              <th key={semester.id} className={tw(thClassName, '')}>
                {gradeLevelSemester.displayName}
              </th>
            )
          })}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  )
}

interface SemesterFieldValue {
  semesterId: Semester['id']
  value: unknown
}

const Item = <T extends SemesterFieldValue>({
  children,
  className,
  value,
  label,
  description,
  ...props
}: {
  children?: (props: {
    value: T['value']
    semesterId: Semester['id']
  }) => ReactNode
  className?: string
  label: string
  description: string
  value: T[]
}) => {
  const activeSchoolYear = useActiveSchoolYear()

  return (
    <tr className={tw('', className)} {...props}>
      <td className="w-full">
        <div className={tw('flex flex-col gap-1')}>
          <span className={tw('font-semibold')}>{label}</span>
          <span className={tw('text-sm text-gray-500')}>{description}</span>
        </div>
      </td>
      {activeSchoolYear?.semesters.map((semester) => {
        const semesterValue = value.find(
          (v) => v.semesterId === semester.id
        )?.value

        return (
          <td
            key={semester.id}
            className={tw('min-w-34 pr-2 text-left last:pr-0')}
          >
            {children?.({ semesterId: semester.id, value: semesterValue }) ??
              null}
          </td>
        )
      })}
    </tr>
  )
}

export const SemesterField = {
  Item,
  Root,
}
