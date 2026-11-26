import type { AverageResult } from '@repo/api/library/entites/calculation-settings/helper/calculate-average-grade.js'
import { GradeTypeSchema } from '@repo/api/library/entites/grade/grade-type.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { AssessmentOutput } from '@repo/api/library/services/assessment/dto/output.js'
import type { CalculationSettingOutput } from '@repo/api/library/services/calculation-settings/dto/output.js'
import type { GradeOutput } from '@repo/api/library/services/grade/dto/output.js'
import type { GradeScaleOutput } from '@repo/api/library/services/gradescale/dto/output.js'
import type { ClassGroupOutput } from '@repo/api/library/services/group/dto/output.js'
import type { StudentOutput } from '@repo/api/library/services/student/dto/output.js'
import type { StudentSemesterOutput } from '@repo/api/library/services/student-semester/dto/output.js'
import type { SubjectSemesterOutput } from '@repo/api/library/services/subject-semester/dto/output.js'
import type { GradeTableGrade } from '../../grade-selector-table/form.js'
import { computeAverageFromData } from '../../helper/average-calculation.js'
import type {
  CourseSemester,
  CourseStudent,
  GradeLevelCalculationConfig,
} from '../../hooks.js'
import { getStudentSemesterTrend, type Trend } from '../../use-trend.jsx'

interface StudentSemesterInput {
  studentSemester: StudentSemesterOutput
  classGroup: ClassGroupOutput
}

export const calculateCourseTableAverages = ({
  students,
  assessments,
  grades,
  semesters,
  semesterId,
  calculationConfigs,
  studentSemesters,
  subjectSemesters,
  calculationSettings,
  gradeScales,
  assessmentOverride,
}: {
  students: CourseStudent[]
  assessments: AssessmentOutput[]
  grades: GradeOutput[]
  semesters: CourseSemester[]
  semesterId: Semester['id']
  calculationConfigs: GradeLevelCalculationConfig[]
  studentSemesters: StudentSemesterInput[]
  subjectSemesters: SubjectSemesterOutput[]
  calculationSettings: CalculationSettingOutput[]
  gradeScales: GradeScaleOutput[]
  assessmentOverride?: {
    assessmentId: AssessmentOutput['id']
    grades: GradeTableGrade[]
  } | null
}): Map<StudentOutput['id'], { average: AverageResult; trend: Trend }> => {
  const selectedSemesterIndex =
    semesters.find((semester) => semester.id === semesterId)?.index || 0

  const previousSemesterId = semesters.find(
    (semester) => semester.index === selectedSemesterIndex - 1
  )?.id

  const calcSettingsById = new Map(
    calculationSettings.map((setting) => [setting.id, setting] as const)
  )

  const gradeScalesById = new Map(
    gradeScales.map((scale) => [scale.id, scale] as const)
  )

  const gradesByStudent = new Map<StudentOutput['id'], GradeOutput[]>()
  grades.forEach((grade) => {
    gradesByStudent.getOrInsert(grade.studentId, []).push(grade)
  })

  const overridesByStudent = new Map<StudentOutput['id'], GradeTableGrade>(
    assessmentOverride?.grades.map((grade) => [grade.studentId, grade] as const)
  )

  const semestersByStudent = new Map<
    StudentOutput['id'],
    Map<Semester['id'], StudentSemesterInput>
  >()

  studentSemesters.forEach((row) => {
    semestersByStudent
      .getOrInsert(row.studentSemester.studentId, new Map())
      .getOrInsert(row.studentSemester.semesterId, row)
  })

  const getRelevantAssessments = (
    targetSemesterId: Semester['id']
  ): {
    ids: Set<AssessmentOutput['id']>
    rows: AssessmentOutput[]
  } => {
    const targetIndex =
      semesters.find((semester) => semester.id === targetSemesterId)?.index || 0

    const semesterIds = new Set(
      semesters
        .filter((semester) => semester.index <= targetIndex)
        .map((semester) => semester.id)
    )

    const rows = assessments.filter((assessment) =>
      semesterIds.has(assessment.semesterId)
    )

    return { ids: new Set(rows.map((assessment) => assessment.id)), rows }
  }

  const currentAssessments = getRelevantAssessments(semesterId)

  const previousAssessments = previousSemesterId
    ? getRelevantAssessments(previousSemesterId)
    : undefined

  const averageFor = ({
    student,
    targetSemesterId,
    relevantAssessments,
    overrideCurrentAssessment = false,
  }: {
    student: CourseStudent
    targetSemesterId: Semester['id']
    relevantAssessments: ReturnType<typeof getRelevantAssessments>
    overrideCurrentAssessment: boolean
  }): AverageResult => {
    const studentSemester = semestersByStudent
      .get(student.id)
      ?.get(targetSemesterId)

    const gradeLevel =
      studentSemester?.classGroup.gradeLevel || (0 as GradeLevel)

    const educationTrack =
      studentSemester?.studentSemester.config.educationTrack ?? 'PRIMARY'

    const subjectSemester = subjectSemesters.find(
      (row) =>
        row.semesterId === targetSemesterId &&
        row.gradeLevel === gradeLevel &&
        row.educationTrack === educationTrack
    )

    const calcSetting = subjectSemester?.calculationSettingsId
      ? calcSettingsById.get(subjectSemester.calculationSettingsId) || null
      : null

    const scale = calcSetting
      ? gradeScalesById.get(calcSetting.gradeScaleId)
      : null

    return computeAverageFromData({
      assessmentOverride:
        overrideCurrentAssessment && assessmentOverride
          ? {
              assessmentId: assessmentOverride.assessmentId,
              grade: overridesByStudent.get(student.id)?.value || '',
              suffix: overridesByStudent.get(student.id)?.suffix || null,
              type: GradeTypeSchema.parse(
                overridesByStudent.get(student.id)?.type || 'REGULAR'
              ),
            }
          : null,
      assessments: relevantAssessments.rows,
      calculationSetting: scale ? calcSetting : null,
      gradeScale: scale ?? null,
      grades: (gradesByStudent.get(student.id) ?? []).filter((grade) =>
        relevantAssessments.ids.has(grade.assessmentId)
      ),
      studentId: student.id,
      subjectSemester,
    })
  }

  return new Map(
    students.map((student) => {
      const average = averageFor({
        overrideCurrentAssessment: true,
        relevantAssessments: currentAssessments,
        student,
        targetSemesterId: semesterId,
      })

      const previousAverage: AverageResult =
        previousSemesterId && previousAssessments
          ? averageFor({
              overrideCurrentAssessment: false,
              relevantAssessments: previousAssessments,
              student,
              targetSemesterId: previousSemesterId,
            })
          : { asNumber: null, asString: '' }

      const calcConfig =
        calculationConfigs.find(
          (item) =>
            item.gradeLevel === student.classGroup.gradeLevel &&
            item.educationTrack === student.educationTrack
        ) || null

      return [
        student.id,
        {
          average,
          trend: getStudentSemesterTrend(
            average.asNumber,
            previousAverage.asNumber,
            calcConfig
          ),
        },
      ]
    })
  )
}
