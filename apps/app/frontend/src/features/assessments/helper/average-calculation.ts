import type { Assessment } from '@repo/api/library/entites/assessment/assessment.js'
import {
  type AverageResult,
  calculateAverageGrade,
  type GradeString,
} from '@repo/api/library/entites/calculation-settings/helper/calculate-average-grade.js'
import type { Grade } from '@repo/api/library/entites/grade/grade.js'
import { DEFAULT_GRADE_SCALE } from '@repo/api/library/entites/grade-scale/default-grade-labels.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { AssessmentOutput } from '@repo/api/library/services/assessment/dto/output.js'
import type { CalculationSettingOutput } from '@repo/api/library/services/calculation-settings/dto/output.js'
import type { GradeOutput } from '@repo/api/library/services/grade/dto/output.js'
import type { GradeScaleOutput } from '@repo/api/library/services/gradescale/dto/output.js'
import type { SubjectSemesterOutput } from '@repo/api/library/services/subject-semester/dto/output.js'

export interface AssessmentOverride {
  assessmentId: Assessment['id']
  grade: Grade['value']
  suffix: Grade['suffix']
  type: Grade['type']
}

export const computeAverageFromData = ({
  assessments,
  subjectSemester,
  calculationSetting,
  gradeScale,
  grades,
  studentId,
  assessmentOverride,
}: {
  assessments: AssessmentOutput[]
  subjectSemester: SubjectSemesterOutput | undefined
  gradeScale: GradeScaleOutput | null
  calculationSetting: CalculationSettingOutput | null
  grades: GradeOutput[]
  studentId: Student['id']
  assessmentOverride?: AssessmentOverride | null
}): AverageResult => {
  if (!assessments.length || !subjectSemester) {
    return { asNumber: null, asString: '' }
  }

  const assessmentIds = assessments.map((a) => a.id)
  const assessmentMap = new Map(assessments.map((a) => [a.id, a]))
  const calculationSettingsConfig = calculationSetting?.config

  if (!calculationSettingsConfig) {
    return { asNumber: null, asString: '' }
  }

  const overriddenGrades = assessmentOverride
    ? [
        ...grades.filter(
          (g) => g.assessmentId !== assessmentOverride.assessmentId
        ),
        {
          assessmentId: assessmentOverride.assessmentId,
          studentId,
          suffix: assessmentOverride.suffix,
          type: assessmentOverride.type,
          value: assessmentOverride.grade,
        } as Grade,
      ]
    : grades

  const relevantGrades =
    subjectSemester.calculationScope === 'semester'
      ? overriddenGrades.filter((g) => assessmentIds.includes(g.assessmentId))
      : overriddenGrades

  return calculateAverageGrade({
    bestGrade: gradeScale?.bestGrade ?? DEFAULT_GRADE_SCALE.bestGrade,
    calculationConfig: calculationSettingsConfig,
    grades: relevantGrades.map((g) => {
      const assessmentType = assessmentMap.get(g.assessmentId)?.type

      return {
        ...g,
        assessmentType: assessmentType || 'default',
      } satisfies GradeString
    }),
    worstGrade: gradeScale?.worstGrade ?? DEFAULT_GRADE_SCALE.worstGrade,
  })
}
