import type { Assessment } from '@repo/api/library/entites/assessment/assessment.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { Badge } from '@repo/ui/components/badge.js'
import { useMemo } from 'react'
import { Focus } from '@/components/focus/index.jsx'
import { withFieldGroup } from '@/components/forms/form.jsx'
import { useCourseTableAverages } from '../course-table/course-table-averages/use-course-table-averages.js'
import { Cell, Row } from '../course-table/table/base.jsx'
import {
  type CourseStudent,
  type GradeLevelCalculationConfig,
  useAssessmentsForStudents,
  useCalculationConfigByGradeLevelAndEducationTrack,
  useCourseSemesters,
  useCourseStudents,
  useGradesOfAssessments,
} from '../hooks.js'
import { StudentAverageBadge } from '../student-average.jsx'
import { type GradeTableGrade, gradeFormOpts } from './form.js'
import type { GradeSelectorProps } from './grade-selector.jsx'
import { StudentGradeSelector } from './student-grade-selector.jsx'

const EMPTY_GRADES: GradeTableGrade[] = []

const CourseStudentAverages = ({
  students,
  calculationConfigs,
  semesterId,
  assessmentId,
  grades: formGrades,
}: {
  students: CourseStudent[]
  calculationConfigs: GradeLevelCalculationConfig[]
  semesterId: Semester['id']
  assessmentId: Assessment['id'] | null
  grades: GradeTableGrade[]
}) => {
  const assessments = useAssessmentsForStudents(students)

  const semesters = useCourseSemesters()

  const assessmentIds = useMemo(
    () => assessments.map((assessment) => assessment.id).sort(),
    [assessments]
  )

  const { data: grades = [] } = useGradesOfAssessments(assessmentIds)

  const assessmentOverride = useMemo(
    () => (assessmentId ? { assessmentId, grades: formGrades } : null),
    [assessmentId, formGrades]
  )

  const averages = useCourseTableAverages({
    assessmentOverride,
    assessments,
    calculationConfigs,
    grades,
    semesterId,
    semesters,
    students,
  })

  return (
    <ul>
      {students.map((student, index) => (
        <Row key={student.id} asChild>
          <li>
            <Cell className="w-full">
              <div className="flex items-center justify-between gap-4">
                <div className="text-gray-600">{index + 1}</div>
                <div className="w-full">
                  <div className="truncate text-nowrap text-gray-500">
                    {student.firstName}
                  </div>
                  <span className="truncate font-semibold text-nowrap">
                    {student.lastName}{' '}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge colorMode="ghost" variant="border">
                    {student.classGroup.displayName}
                  </Badge>
                  <StudentAverageBadge
                    average={
                      averages.get(student.id)?.average ?? {
                        asNumber: null,
                        asString: '',
                      }
                    }
                  />
                </div>
              </div>
            </Cell>
          </li>
        </Row>
      ))}
    </ul>
  )
}

export const GradeSelectorTable = withFieldGroup({
  defaultValues: gradeFormOpts.defaultValues,
  props: {
    assessmentId: null as Assessment['id'] | null,
    assessmentType: 'default' as Assessment['type'],
    mode: 'assessment' as GradeSelectorProps['mode'],
    semesterId: '' as Semester['id'],
  },
  render: ({ group, mode, assessmentId, semesterId, assessmentType }) => {
    const courseStudents = useCourseStudents()

    const calculationConfigByGradeLevelAndEducationTrack =
      useCalculationConfigByGradeLevelAndEducationTrack()

    return (
      <div className="space-y-4 px-4">
        <div className="flex gap-6">
          <div className="min-w-60 shrink-0 border-r border-gray-300 pr-4">
            <group.Subscribe
              selector={(s) =>
                mode === 'assessment' ? s.values.grades : EMPTY_GRADES
              }
            >
              {(grades) => (
                <CourseStudentAverages
                  students={courseStudents}
                  calculationConfigs={
                    calculationConfigByGradeLevelAndEducationTrack
                  }
                  semesterId={semesterId}
                  assessmentId={mode === 'assessment' ? assessmentId : null}
                  grades={grades}
                />
              )}
            </group.Subscribe>
          </div>
          <div className="w-full">
            <Focus.Root groupId="student-grade-selector">
              <ul>
                {courseStudents.map((student, index) => {
                  const gradeLevel = student.classGroup.gradeLevel
                  const calcConfig =
                    calculationConfigByGradeLevelAndEducationTrack.find(
                      (c) =>
                        c.gradeLevel === gradeLevel &&
                        c.educationTrack === student.educationTrack
                    )

                  const showSuffixToggle = calcConfig?.allowSuffixes ?? false

                  const hasAssessmentType = assessmentType
                    ? calcConfig?.categories[assessmentType] !== undefined
                    : true

                  return (
                    <Row key={student.id} asChild>
                      <li>
                        <StudentGradeSelector
                          studentId={student.id}
                          studentIndex={index}
                          form={group}
                          fields={{ grades: 'grades' }}
                          mode={mode}
                          showSuffixToggle={showSuffixToggle}
                          calculationConfig={calcConfig}
                          disabled={!hasAssessmentType}
                        />
                      </li>
                    </Row>
                  )
                })}
              </ul>
            </Focus.Root>
          </div>
        </div>
      </div>
    )
  },
})
