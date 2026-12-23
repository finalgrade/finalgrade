import { ASSESSMENT_TYPE_DISPLAY_NAME_MAP } from '@repo/api/library/entites/assessment/assessment-type.js'
import { createGradeId } from '@repo/api/library/entites/grade/grade-id.js'
import type { AssessmentOutput } from '@repo/api/library/services/assessment/dto/output.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import type { GradeOutput } from '@repo/api/library/services/grade/dto/output.js'
import { createTeachingGroupDisplayName } from '@repo/api/library/services/teaching-groups/helper.js'
import { Empty } from '@repo/ui/components/empty.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { tw } from '@repo/ui/lib/tw.js'
import { getByKey, SYMBOLS } from '@repo/utils'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { memo, useMemo } from 'react'
import { PiGraduationCap } from 'react-icons/pi'
import { unique } from 'remeda'
import { classGroupCollection } from '@/api/db/class-group.js'
import { teachingGroupCollection } from '@/api/db/teaching-group.js'
import { useActiveSchoolYear, useIsAdmin } from '@/api/queries.jsx'
import { formatDate } from '@/lib/date.js'
import { useAssessmentGradesDialog } from '../assessments-grades-dialog/use-assessment-dialog.js'
import {
  type CourseStudent,
  type GradeLevelCalculationConfig,
  useCourseParams,
  useCourseSubject,
} from '../hooks.js'
import {
  AssessmentCol,
  CourseTableCenterHeaderScroller,
  HeadCell,
  Row,
} from './table/base.jsx'
import { GradeButton } from './table/grade-button.jsx'

const AssessmentHeadCell = memo(
  ({
    assessment,
    index,
    calculationConfigs,
    average,
    groupDisplayName,
    disabled,
  }: {
    assessment: AssessmentOutput
    index: number
    calculationConfigs: GradeLevelCalculationConfig[]
    average: string | null
    groupDisplayName: string
    disabled: boolean
  }) => {
    const writtenAt = assessment.writtenAt
      ? formatDate(new Date(assessment.writtenAt))
      : ''

    const categoryNames = unique(
      calculationConfigs.map(
        (c) =>
          getByKey(c.categories, assessment.type)?.displayName ||
          ASSESSMENT_TYPE_DISPLAY_NAME_MAP[assessment.type] ||
          'unbekannt'
      )
    ).join(', ')

    const labelContent = (
      <div className="space-y-1 text-center text-base">
        {writtenAt && <div className="text-gray-400">{writtenAt}</div>}
        <div className="font-semibold capitalize">
          {assessment.displayName || 'Leistungsüberprüfung'}
        </div>
        <div className="text-gray-400">{categoryNames}</div>
        <div className="text-gray-400">{groupDisplayName}</div>
      </div>
    )

    return (
      <AssessmentCol key={assessment.id} className="border-transparent">
        <HeadCell>
          <IconButton
            label={assessment.displayName}
            labelContent={labelContent}
            className={tw(
              'size-12 rounded-xl border border-gray-200 text-sm font-normal',
              !disabled && 'hover:bg-gray-100'
            )}
            onClick={() => {
              useAssessmentGradesDialog.open({
                assessmentId: assessment.id,
                studentId: null,
              })
            }}
            disabled={disabled}
          >
            <div className="space-y-1">
              <div className="">
                <div>{SYMBOLS.average}</div>
                <div className="font-medium whitespace-nowrap text-gray-900">
                  {average ? (
                    <span>{average.replace('.', ',')}</span>
                  ) : (
                    <span>{SYMBOLS.none}</span>
                  )}
                </div>
              </div>
            </div>
          </IconButton>
        </HeadCell>
      </AssessmentCol>
    )
  }
)

export const CourseTableCenterHeader = ({
  assessments,
  calculationConfigs,
  averagesByAssessment,
}: {
  assessments: AssessmentOutput[]
  calculationConfigs: GradeLevelCalculationConfig[]
  averagesByAssessment: Map<string, string | null>
}) => {
  const { semesterId, classGroupId, teachingGroupId } = useCourseParams()

  const activeSchoolYear = useActiveSchoolYear()

  const { data: subject } = useCourseSubject()

  const { data: classGroups = [] } = useLiveQuery({
    query: (q) => {
      return q
        .from({ group: classGroupCollection })
        .where(({ group }) =>
          eq(group.schoolYearId, activeSchoolYear.schoolYearId)
        )
    },
  })

  const { data: teachingGroups = [] } = useLiveQuery({
    query: (q) => {
      return q
        .from({ group: teachingGroupCollection })
        .where(({ group }) =>
          eq(group.schoolYearId, activeSchoolYear.schoolYearId)
        )
    },
  })

  const classGroupsById = new Map(classGroups.map((group) => [group.id, group]))

  const teachingGroupsById = new Map(
    teachingGroups.map((group) => [group.id, group])
  )

  const assessmentsOfSemester = useMemo(
    () =>
      assessments.filter((assessment) => assessment.semesterId === semesterId),
    [assessments, semesterId]
  )

  return (
    <CourseTableCenterHeaderScroller>
      <Row>
        {assessmentsOfSemester?.map((assessment, index) => {
          const classGroup = assessment.classGroupId
            ? classGroupsById.get(assessment.classGroupId)
            : null

          const teachingGroup = assessment.teachingGroupId
            ? teachingGroupsById.get(assessment.teachingGroupId)
            : null

          const groupDisplayName =
            assessment.classGroupId && classGroup
              ? createClassGroupDisplayName(classGroup)
              : teachingGroup
                ? createTeachingGroupDisplayName({
                    gradeLevels: teachingGroup.gradeLevels,
                    subjectDisplayName: subject?.displayName || '',
                    teachingGroupIndex: teachingGroup.index,
                  })
                : ''

          return (
            <AssessmentHeadCell
              key={assessment.id}
              assessment={assessment}
              index={index}
              calculationConfigs={calculationConfigs}
              average={averagesByAssessment.get(assessment.id) ?? null}
              groupDisplayName={groupDisplayName}
              disabled={
                assessment.classGroupId !== classGroupId &&
                assessment.teachingGroupId !== teachingGroupId
              }
            />
          )
        })}
      </Row>
    </CourseTableCenterHeaderScroller>
  )
}

export const CourseTableCenter = ({
  students,
  assessments,
  gradesById,
  calculationConfigs,
}: {
  students: CourseStudent[]
  assessments: AssessmentOutput[]
  gradesById: Map<GradeOutput['id'], GradeOutput>
  calculationConfigs: GradeLevelCalculationConfig[]
}) => {
  const { semesterId, classGroupId, teachingGroupId } = useCourseParams()

  const isAdmin = useIsAdmin()

  const assessmentsOfSemester = assessments.filter(
    (assessment) => assessment.semesterId === semesterId
  )

  if (assessmentsOfSemester.length === 0) {
    return (
      <Empty.Root>
        <Empty.Header>
          <Empty.Icon>
            <PiGraduationCap />
          </Empty.Icon>
          <Empty.Title>Keine Leistungsüberprüfungen gefunden</Empty.Title>
          <Empty.Description>
            Lege eine erste Leistungsüberprüfungen für diesen Kurs an.
          </Empty.Description>
        </Empty.Header>
      </Empty.Root>
    )
  }

  return (
    <ul>
      {students.map((student) => {
        const calculationConfig = calculationConfigs.find(
          (config) =>
            config.gradeLevel === student.classGroup.gradeLevel &&
            config.educationTrack === student.educationTrack
        )
        return (
          <Row key={student.id} asChild>
            <li>
              {assessmentsOfSemester.map((assessment) => {
                const isForeignAssessment =
                  assessment.classGroupId !== classGroupId &&
                  assessment.teachingGroupId !== teachingGroupId

                return (
                  <AssessmentCol
                    key={assessment.id}
                    highlight={assessment.type === 'klausur'}
                    disabled={isForeignAssessment}
                  >
                    <GradeButton
                      studentId={student.id}
                      assessmentId={assessment.id}
                      grade={gradesById.get(
                        createGradeId({
                          assessmentId: assessment.id,
                          studentId: student.id,
                        })
                      )}
                      calculationConfig={calculationConfig}
                      disabled={isAdmin ? false : isForeignAssessment}
                    />
                  </AssessmentCol>
                )
              })}
            </li>
          </Row>
        )
      })}
    </ul>
  )
}
