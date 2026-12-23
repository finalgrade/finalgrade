import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { AssessmentOutput } from '@repo/api/library/services/assessment/dto/output.js'
import type { GradeOutput } from '@repo/api/library/services/grade/dto/output.js'
import { and, eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { calculationSettingsCollection } from '@/api/db/calculation-settings.js'
import { classGroupCollection } from '@/api/db/class-group.js'
import { gradeScaleCollection } from '@/api/db/gradescale.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { subjectSemesterCollection } from '@/api/db/subject-semesters.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import type { GradeTableGrade } from '../../grade-selector-table/form.js'
import {
  type CourseSemester,
  type CourseStudent,
  type GradeLevelCalculationConfig,
  useCourseParams,
} from '../../hooks.js'
import { calculateCourseTableAverages } from './calculate-course-table-averages.js'

export const useCourseTableAverages = ({
  students,
  assessments,
  grades,
  semesters,
  calculationConfigs,
  semesterId,
  assessmentOverride,
}: {
  students: CourseStudent[]
  assessments: AssessmentOutput[]
  grades: GradeOutput[]
  semesters: CourseSemester[]
  calculationConfigs: GradeLevelCalculationConfig[]
  semesterId: Semester['id']
  assessmentOverride?: {
    assessmentId: AssessmentOutput['id']
    grades: GradeTableGrade[]
  } | null
}) => {
  const { subjectId } = useCourseParams()

  const activeSchoolYear = useActiveSchoolYear()

  const studentIds = useMemo(
    () => students.map((student) => student.id),
    [students]
  )

  const { data: studentSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (studentIds.length === 0) {
        return undefined
      }

      const groups = q
        .from({ classGroup: classGroupCollection })
        .where(({ classGroup }) =>
          eq(classGroup.schoolYearId, activeSchoolYear.schoolYearId)
        )

      return q
        .from({ studentSemester: studentSemesterCollection })
        .innerJoin({ classGroup: groups }, ({ studentSemester, classGroup }) =>
          eq(studentSemester.classGroupId, classGroup.id)
        )
        .where(({ studentSemester }) =>
          and(
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId),
            inArray(studentSemester.studentId, studentIds)
          )
        )
    },
  })

  const { data: subjectSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!subjectId) {
        return undefined
      }

      return q
        .from({ subjectSemester: subjectSemesterCollection })
        .where(({ subjectSemester }) =>
          and(
            eq(subjectSemester.schoolYearId, activeSchoolYear.schoolYearId),
            eq(subjectSemester.subjectId, subjectId)
          )
        )
    },
  })

  const { data: calculationSettings } = useLiveQuery({
    query: (q) => q.from({ setting: calculationSettingsCollection }),
  })

  const { data: gradeScales } = useLiveQuery({
    query: (q) => q.from({ scale: gradeScaleCollection }),
  })

  return useMemo(
    () =>
      calculateCourseTableAverages({
        assessmentOverride,
        assessments,
        calculationConfigs,
        calculationSettings,
        gradeScales,
        grades,
        semesterId,
        semesters,
        studentSemesters,
        students,
        subjectSemesters,
      }),
    [
      assessments,
      assessmentOverride,
      calculationConfigs,
      calculationSettings,
      gradeScales,
      grades,
      semesterId,
      semesters,
      studentSemesters,
      students,
      subjectSemesters,
    ]
  )
}
