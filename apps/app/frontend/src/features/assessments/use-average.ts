import type { AverageResult } from '@repo/api/library/entites/calculation-settings/helper/calculate-average-grade.js'
import { createGradeId } from '@repo/api/library/entites/grade/grade-id.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { and, eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { calculationSettingsCollection } from '@/api/db/calculation-settings.js'
import { gradeCollection } from '@/api/db/grade.js'
import { gradeScaleCollection } from '@/api/db/gradescale.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import {
  type AssessmentOverride,
  computeAverageFromData,
} from './helper/average-calculation.js'
import {
  useAssessments,
  useCourseParams,
  useCourseSemesters,
  useStudentSemesters,
  useSubjectSemester,
} from './hooks.js'

export const useAverage = ({
  studentId,
  semesterId,
  assessmentOverride,
}: {
  studentId: Student['id']
  semesterId: Semester['id']
  assessmentOverride?: AssessmentOverride
}): AverageResult => {
  const assessmentsOfSchoolYear = useAssessments()
  const courseSemesters = useCourseSemesters()

  const { subjectId } = useCourseParams()
  const activeSchoolYear = useActiveSchoolYear()

  const selectedSemesterIndex =
    courseSemesters.find((s) => s.id === semesterId)?.index || 0

  const relevantSemesterIds = courseSemesters
    .filter((s) => s.index <= selectedSemesterIndex)
    .map((s) => s.id)

  const assessments = assessmentsOfSchoolYear.filter((a) =>
    relevantSemesterIds.includes(a.semesterId)
  )

  const assessmentIds = assessments.map((a) => a.id)

  const { data: studentSemesters } = useStudentSemesters(studentId)
  const studentSemester = studentSemesters?.find(
    (s) => s.studentSemester.semesterId === semesterId
  )

  const gradeLevel = studentSemester?.classGroup.gradeLevel || (0 as GradeLevel)
  const educationTrack =
    studentSemester?.studentSemester.config.educationTrack ?? 'PRIMARY'

  const { data: subjectSemester } = useSubjectSemester({
    educationTrack,
    gradeLevel,
    schoolYearId: activeSchoolYear.schoolYearId,
    semesterId,
    subjectId,
  })

  const calculationSettingsId = subjectSemester?.calculationSettingsId || null

  const { data: calculationSetting } = useLiveQuery({
    query: (q) => {
      if (!calculationSettingsId) {
        return undefined
      }

      return q
        .from({ c: calculationSettingsCollection })
        .innerJoin({ gradeScale: gradeScaleCollection }, ({ c, gradeScale }) =>
          eq(c.gradeScaleId, gradeScale.id)
        )
        .where(({ c }) => eq(c.id, calculationSettingsId))
        .findOne()
    },
  })

  const gradeIds = assessmentIds.map((assessmentId) =>
    createGradeId({ assessmentId, studentId })
  )

  const { data: grades = [] } = useLiveQuery({
    query: (q) =>
      q
        .from({ g: gradeCollection })
        .where(({ g }) =>
          and(inArray(g.id, gradeIds), inArray(g.assessmentId, assessmentIds))
        ),
  })

  return useMemo(
    () =>
      computeAverageFromData({
        assessmentOverride,
        assessments,
        calculationSetting: calculationSetting?.c || null,
        gradeScale: calculationSetting?.gradeScale || null,
        grades,
        studentId,
        subjectSemester,
      }),
    [
      assessments,
      subjectSemester,
      calculationSetting,
      grades,
      studentId,
      assessmentOverride,
    ]
  )
}
