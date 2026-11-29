import type { Grade } from '@repo/api/library/entites/grade/grade.js'
import type {
  GradeSuffix,
  GradeValueType,
} from '@repo/api/library/entites/grade/grade-value.js'
import type { ReportGradeType } from '@repo/api/library/entites/student-subject-semester/final-grade-type.js'
import { formOptions } from '@tanstack/react-form'

export interface GradeTableGrade {
  studentId: Grade['studentId']
  isNew: boolean
  value: string
  suffix: GradeSuffix
  type: GradeValueType | ReportGradeType
}

export interface GradeFormFields {
  grades: Array<GradeTableGrade>
}

export const gradeFormOpts = formOptions({
  defaultValues: {
    grades: [] as GradeFormFields['grades'],
  } as GradeFormFields,
})
