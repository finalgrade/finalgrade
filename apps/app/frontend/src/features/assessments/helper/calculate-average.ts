import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createGradeId } from '@repo/api/library/entites/grade/grade-id.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { ReportGradeType } from '@repo/api/library/entites/student-subject-semester/final-grade-type.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import type { AssessmentOutput } from '@repo/api/library/services/assessment/dto/output.js'
import type { GradeOutput } from '@repo/api/library/services/grade/dto/output.js'
import type { ClassGroupOutput } from '@repo/api/library/services/group/dto/output.js'
import type { SemesterOutput } from '@repo/api/library/services/semesters/dto/output.js'
import type { StudentSemesterOutput } from '@repo/api/library/services/student-semester/dto/output.js'
import type { SubjectSemesterOutput } from '@repo/api/library/services/subject-semester/dto/output.js'
import { and, eq, inArray, queryOnce } from '@tanstack/react-db'
import { assessmentCollection } from '@/api/db/assessment.js'
import { calculationSettingsCollection } from '@/api/db/calculation-settings.js'
import { classGroupCollection } from '@/api/db/class-group.js'
import { gradeCollection } from '@/api/db/grade.js'
import { gradeScaleCollection } from '@/api/db/gradescale.js'
import { semesterCollection } from '@/api/db/semester.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { subjectSemesterCollection } from '@/api/db/subject-semesters.js'
import { computeAverageFromData } from './average-calculation.js'

export type { AssessmentOverride } from './average-calculation.js'

export interface StudentSubjectSemesterInput {
  studentId: Student['id']
  value: string
  type: ReportGradeType
}

export interface CalculateAverageForStudentsResult {
  studentId: Student['id']
  value: string
  type: ReportGradeType
}

export const calculateAverageForStudentSubjectSemester = async ({
  semesterId,
  schoolYearId,
  subjectId,
  classGroupId,
  teachingGroupId,
  studentSubjectSemesters,
}: {
  semesterId: Semester['id']
  schoolYearId: SchoolYearId
  subjectId: Subject['id']
  classGroupId: ClassGroup['id'] | null
  teachingGroupId: TeachingGroup['id'] | null
  studentSubjectSemesters: StudentSubjectSemesterInput[]
}): Promise<CalculateAverageForStudentsResult[]> => {
  if (!studentSubjectSemesters.length) {
    return []
  }

  // --- Shared data (one fetch per collection) ---

  const semesters = (await queryOnce((q) =>
    q
      .from({ s: semesterCollection })
      .where(({ s }) => eq(s.schoolYearId, schoolYearId))
      .orderBy(({ s }) => s.startsAt, 'asc')
  )) as unknown as SemesterOutput[]

  const selectedSemesterIndex = semesters.findIndex((s) => s.id === semesterId)
  const relevantSemesterIds = semesters
    .filter((_, i) => i <= selectedSemesterIndex)
    .map((s) => s.id)

  if (!relevantSemesterIds.length) {
    return []
  }

  const assessments = (await queryOnce((q) => {
    const base = q
      .from({ a: assessmentCollection })
      .where(({ a }) => eq(a.schoolYearId, schoolYearId))
      .where(({ a }) => eq(a.subjectId, subjectId))
      .where(({ a }) => inArray(a.semesterId, relevantSemesterIds))
    if (classGroupId) {
      return base.where(({ a }) => eq(a.classGroupId, classGroupId))
    }
    return base.where(({ a }) => eq(a.teachingGroupId, teachingGroupId))
  })) as unknown as AssessmentOutput[]

  const assessmentIds = assessments.map((a) => a.id)

  if (!assessmentIds.length) {
    return []
  }

  const studentIds = studentSubjectSemesters.map((g) => g.studentId)

  // Batch: all student semesters + class group semesters in one query
  const studentSemesterRows = (await queryOnce((q) =>
    q
      .from({ ss: studentSemesterCollection })
      .innerJoin({ cg: classGroupCollection }, ({ ss, cg }) =>
        eq(ss.classGroupId, cg.id)
      )
      .where(({ ss }) => inArray(ss.studentId, studentIds))
      .where(({ ss }) => eq(ss.semesterId, semesterId))
      .where(({ ss }) => eq(ss.schoolYearId, schoolYearId))
      .where(({ cg }) => eq(cg.schoolYearId, schoolYearId))
  )) as unknown as {
    ss: StudentSemesterOutput
    cg: ClassGroupOutput
  }[]

  // Batch: all subject semesters of this subject in this semester
  const subjectSemesters = (await queryOnce((q) =>
    q
      .from({ ss: subjectSemesterCollection })
      .where(({ ss }) => eq(ss.semesterId, semesterId))
      .where(({ ss }) => eq(ss.subjectId, subjectId))
      .where(({ ss }) => eq(ss.schoolYearId, schoolYearId))
  )) as SubjectSemesterOutput[]

  // Batch: all grades for all students across all relevant assessments
  const allGradeIds = studentIds.flatMap((studentId) =>
    assessmentIds.map((assessmentId) =>
      createGradeId({ assessmentId, studentId })
    )
  )

  const allGrades = (await queryOnce((q) =>
    q
      .from({ g: gradeCollection })
      .where(({ g }) =>
        and(inArray(g.id, allGradeIds), inArray(g.assessmentId, assessmentIds))
      )
  )) as unknown as GradeOutput[]

  // --- Per-student computation ---

  return studentSubjectSemesters.map((finalG) => {
    const studentSemesterRow = studentSemesterRows.find(
      (r) => r.ss.studentId === finalG.studentId
    )

    const gradeLevel = studentSemesterRow?.cg.gradeLevel || (0 as GradeLevel)

    const subjectSemesterOfGradeLevelAndEducationTrack = subjectSemesters.find(
      (config) =>
        config.gradeLevel === gradeLevel &&
        config.educationTrack === studentSemesterRow?.ss.config.educationTrack
    )

    const calculationSetting =
      subjectSemesterOfGradeLevelAndEducationTrack?.calculationSettingsId
        ? calculationSettingsCollection.get(
            subjectSemesterOfGradeLevelAndEducationTrack.calculationSettingsId
          ) || null
        : null

    const gradeScale = calculationSetting
      ? gradeScaleCollection.get(calculationSetting.gradeScaleId) || null
      : null

    const studentGrades = allGrades.filter(
      (g) => g.studentId === finalG.studentId
    )

    const average = computeAverageFromData({
      assessments,
      calculationSetting,
      gradeScale,
      grades: studentGrades,
      studentId: finalG.studentId,
      subjectSemester: subjectSemesterOfGradeLevelAndEducationTrack,
    })

    const studentSubjectSemester = studentSubjectSemesters.find(
      (fg) => fg.studentId === finalG.studentId
    )

    if (studentSubjectSemester && studentSubjectSemester.type !== 'REGULAR') {
      return {
        studentId: finalG.studentId,
        type: studentSubjectSemester.type,
        value: studentSubjectSemester.value,
      } satisfies CalculateAverageForStudentsResult
    }

    let value: string
    if (studentSubjectSemester?.value) {
      value = studentSubjectSemester.value
    } else if (average.asNumber !== null) {
      const rounded = Math.round(average.asNumber)
      value = String(rounded)
    } else {
      value = ''
    }

    return {
      studentId: finalG.studentId,
      type: 'REGULAR' as const,
      value,
    } satisfies CalculateAverageForStudentsResult
  })
}
