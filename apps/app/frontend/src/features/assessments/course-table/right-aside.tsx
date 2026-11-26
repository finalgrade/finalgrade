import type { AverageResult } from '@repo/api/library/entites/calculation-settings/helper/calculate-average-grade.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { and, eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { studentSubjectSemesterCollection } from '@/api/db/student-subject-semester.js'
import {
  type CourseStudent,
  type GradeLevelCalculationConfig,
  useCourseParams,
} from '../hooks.js'
import type { Trend } from '../use-trend.js'
import { HeadCell, Row } from './table/base.jsx'
import { CourseFinalGradeButton } from './table/final-grade-button.jsx'

export const CourseTableRightAsideHeader = () => {
  return (
    <Row>
      <HeadCell>Endnote</HeadCell>
    </Row>
  )
}

export const CourseTableRightAside = ({
  students,
  averagesByStudent,
  calculationConfigs,
}: {
  students: CourseStudent[]
  averagesByStudent: Map<
    Student['id'],
    { average: AverageResult; trend: Trend }
  >
  calculationConfigs: GradeLevelCalculationConfig[]
}) => {
  const { semesterId, subjectId } = useCourseParams()

  const studentIds = students.map((student) => student.id)

  const { data: reportGrades = [] } = useLiveQuery({
    query: (q) => {
      if (!semesterId || !subjectId || studentIds.length === 0) {
        return undefined
      }

      return q
        .from({ row: studentSubjectSemesterCollection })
        .where(({ row }) =>
          and(
            eq(row.semesterId, semesterId),
            eq(row.subjectId, subjectId),
            inArray(row.studentId, studentIds)
          )
        )
    },
  })

  const reportGradesByStudent = new Map(
    reportGrades.map((row) => [row.studentId, row.grades.reportGrade])
  )

  return (
    <ul>
      {students.map((student) => {
        const result = averagesByStudent.get(student.id)

        const calculationConfig = calculationConfigs.find(
          (config) =>
            config.gradeLevel === student.classGroup.gradeLevel &&
            config.educationTrack === student.educationTrack
        )

        return (
          <Row key={student.id} asChild>
            <li className="flex gap-2 px-2">
              <CourseFinalGradeButton
                studentId={student.id}
                semesterId={semesterId}
                average={result?.average ?? null}
                trend={result?.trend ?? 'unknown'}
                calculationConfig={calculationConfig}
                reportGrade={reportGradesByStudent.get(student.id)}
              />
            </li>
          </Row>
        )
      })}
    </ul>
  )
}
