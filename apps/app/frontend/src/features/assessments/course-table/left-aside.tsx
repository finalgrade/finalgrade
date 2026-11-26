import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import {
  shortenHumanFirstName,
  shortenHumanLastName,
} from '@repo/api/library/services/document/human-name-helper.js'
import { Badge } from '@repo/ui/components/badge.js'
import {
  PiArrowFatRight,
  PiCaretCircleUp,
  PiCrownSimple,
  PiQuestionMark,
} from 'react-icons/pi'
import { useCourseConfig } from '@/api/queries.jsx'
import { getAchievementLevelDisplayState } from '@/features/course/course-config/helper.js'
import { type CourseStudent, useCourseParams } from '../hooks.js'
import { Cell, HeadCell, Row } from './table/base.jsx'

export const CourseTableLeftAsideHeader = ({
  totalStudents,
}: {
  totalStudents: number
}) => {
  return (
    <Row>
      <HeadCell>
        Schüler <span className="text-gray-500">({totalStudents})</span>
      </HeadCell>
    </Row>
  )
}

export const CourseTableLeftAside = ({
  students,
}: {
  students: CourseStudent[]
}) => {
  const { schoolYearId, semesterId, subjectId, classGroupId, teachingGroupId } =
    useCourseParams()

  const { data: courseConfig } = useCourseConfig({
    groupId: teachingGroupId || classGroupId || ('' as ClassGroup['id']),
    schoolYearId,
    subjectId,
    type: teachingGroupId ? 'teachingGroup' : 'classGroup',
  })

  return (
    <ul>
      {students.map((student, index) => {
        const maxLength = 18
        const studentLastName = shortenHumanLastName(
          student.lastName,
          maxLength
        )
        const studentFirstName = shortenHumanFirstName(
          student.firstName,
          maxLength
        )

        const achievementLevelDisplayState = getAchievementLevelDisplayState({
          achievementLevel: student.achievementLevel,
          educationTrack: student.educationTrack,
          enabled: !!courseConfig?.settings.enabledAchievementLevel,
        })

        return (
          <Row key={student.id} asChild>
            <li>
              <Cell className="mr-2 w-full">
                <div className="flex items-center justify-between gap-4">
                  <div className="text-gray-600">
                    {(index + 1).toString().padStart(2, '0')}
                  </div>
                  <div className="w-full truncate">
                    <span className="font-semibold">{studentFirstName}</span>
                    <div className="text-gray-500">{studentLastName}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {achievementLevelDisplayState !== 'none' && (
                      <Badge colorMode="orange">
                        {achievementLevelDisplayState === 'advanced' && (
                          <PiCrownSimple />
                        )}
                        {achievementLevelDisplayState === 'extended' && (
                          <PiCaretCircleUp />
                        )}
                        {achievementLevelDisplayState === 'basic' && (
                          <PiArrowFatRight />
                        )}
                        {achievementLevelDisplayState === 'pending' && (
                          <PiQuestionMark />
                        )}
                      </Badge>
                    )}
                    <Badge colorMode="gray">
                      {student.classGroup.displayName}
                    </Badge>
                  </div>
                </div>
              </Cell>
            </li>
          </Row>
        )
      })}
    </ul>
  )
}
