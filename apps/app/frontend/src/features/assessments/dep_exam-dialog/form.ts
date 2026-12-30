import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { GraduationType } from '@repo/api/library/entites/student-exam/graduation-type.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { StudentExamOutput } from '@repo/api/library/services/student-exam/dto/output.js'
import type { StudentExamComponentOutput } from '@repo/api/library/services/student-exam-component/dto/output.js'
import type { StudentExamSubjectOutput } from '@repo/api/library/services/student-exam-subject/dto/output.js'
import { createNanoId } from '@repo/utils'
import { formOptions } from '@tanstack/react-form'

export type ExamWithSubjects = StudentExamOutput & {
  subjects: (StudentExamSubjectOutput & {
    components: StudentExamComponentOutput[]
  })[]
}

export type PendingExamUpdate = {
  sourceExamId: StudentExamOutput['id'] | null
  exam: StudentExamOutput
  subject: StudentExamSubjectOutput
  components: StudentExamComponentOutput[]
}

export interface ExamGradeRow {
  studentId: Student['id']
  examId: StudentExamOutput['id'] | null
  graduationType: GraduationType | null
  yearlyGrade: string
  writtenExam: string
  oralExam: string
  finalGrade: string
  dirty: boolean
}

export interface StudentSubjectSemestersFormFields {
  grades: ExamGradeRow[]
}

export const examFormOpts = formOptions({
  defaultValues: {
    grades: [] as ExamGradeRow[],
  } satisfies StudentSubjectSemestersFormFields,
})

export const getExamUpdate = (
  row: ExamGradeRow,
  exams: ExamWithSubjects[],
  semesterId: Semester['id'],
  schoolYearId: SchoolYearId,
  subjectId: Subject['id'],
  previous: PendingExamUpdate | undefined,
  now: string
): PendingExamUpdate => {
  if (!row.graduationType) {
    throw new Error('Abschluss fehlt')
  }
  const target =
    exams.find(
      (e) =>
        e.studentId === row.studentId &&
        e.attempt === 1 &&
        e.graduationType === row.graduationType
    ) ??
    (previous?.exam.graduationType === row.graduationType
      ? previous.exam
      : undefined)

  const source = exams.find((e) => e.id === row.examId)

  const subject =
    previous?.sourceExamId === row.examId
      ? { ...previous.subject, components: previous.components }
      : source?.subjects.find((item) => item.subjectId === subjectId)

  const exam: StudentExamOutput = {
    attempt: 1,
    createdAt: target?.createdAt ?? now,
    graduationType: row.graduationType,
    id: target?.id ?? createNanoId<StudentExamOutput['id']>(),
    schoolYearId,
    semesterId,
    studentId: row.studentId,
    updatedAt: now,
  }

  const examSubject: StudentExamSubjectOutput = {
    createdAt: subject?.createdAt ?? now,
    examId: exam.id,
    finalGrade: row.finalGrade,
    id: subject?.id ?? createNanoId<StudentExamSubjectOutput['id']>(),
    subjectId,
    updatedAt: now,
    yearlyGrade: row.yearlyGrade,
  }

  const components =
    subject?.components.map((component) => ({ ...component })) ?? []

  ;(
    [
      ['written', row.writtenExam],
      ['oral', row.oralExam],
    ] as const
  ).forEach(([type, grade]) => {
    const index = components.findIndex((component) => component.type === type)
    if (index >= 0) {
      components[index].grade = grade
    } else if (grade) {
      components.push({
        createdAt: now,
        date: null,
        examSubjectId: examSubject.id,
        grade,
        id: createNanoId<StudentExamComponentOutput['id']>(),
        type,
        updatedAt: now,
      })
    }
  })
  return { components, exam, sourceExamId: row.examId, subject: examSubject }
}

export const getExamRow = (
  studentId: Student['id'],
  graduationType: GraduationType | null,
  exam: ExamWithSubjects | undefined,
  subjectId: Subject['id']
): ExamGradeRow => {
  const subject = exam?.subjects.find((item) => item.subjectId === subjectId)
  return {
    dirty: false,
    examId: subject ? (exam?.id ?? null) : null,
    finalGrade: subject?.finalGrade ?? '',
    graduationType,
    oralExam:
      subject?.components.find((item) => item.type === 'oral')?.grade ?? '',
    studentId,
    writtenExam:
      subject?.components.find((item) => item.type === 'written')?.grade ?? '',
    yearlyGrade: subject?.yearlyGrade ?? '',
  }
}

export const getDefaultExamRow = (
  student: {
    id: Student['id']
    educationTrack: EducationTrack | null
    classGroup: { gradeLevel: number }
  },
  exams: ExamWithSubjects[],
  subjectId: Subject['id']
): ExamGradeRow => {
  const gradeLevel = student.classGroup.gradeLevel
  const suggested: GraduationType | null =
    gradeLevel === 9
      ? 'esa'
      : gradeLevel === 10
        ? student.educationTrack === 'LOWER_SECONDARY'
          ? 'eesa'
          : 'msa'
        : gradeLevel >= 12 && student.educationTrack === 'GYMNASIAL'
          ? 'ahr'
          : null
  const studentExams = exams.filter(
    (exam) => exam.studentId === student.id && exam.attempt === 1
  )
  const existing =
    studentExams.find(
      (exam) =>
        exam.graduationType === suggested &&
        exam.subjects.some((subject) => subject.subjectId === subjectId)
    ) ??
    studentExams.find((exam) =>
      exam.subjects.some((subject) => subject.subjectId === subjectId)
    )
  const graduationType =
    existing?.graduationType ??
    studentExams.find((exam) => exam.graduationType === suggested)
      ?.graduationType ??
    (studentExams.length === 1 ? studentExams[0].graduationType : suggested)
  return getExamRow(student.id, graduationType, existing, subjectId)
}
