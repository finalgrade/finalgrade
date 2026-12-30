import { cleanStudentExam } from '#api/library/cleaner/student-exam.js'
import type { StudentExam } from '#api/library/entites/student-exam/student-exam.js'
import { Service } from '../service.js'
import type { StudentExamInput } from './dto/input.js'
import type { ListStudentExamArgs, StudentExamOutput } from './dto/output.js'

export class StudentExamService extends Service {
  public async list(input: ListStudentExamArgs): Promise<StudentExamOutput[]> {
    if (!input.studentIds.length) {
      return []
    }

    const semesters = await this.ctx.store.semesters.getAll({
      schoolYearIds: input.schoolYearIds,
    })

    if (!semesters.length) {
      return []
    }

    const exams = await this.ctx.store.studentExams.getAll({
      semesterIds: semesters.map((semester) => semester.id),
      studentIds: input.studentIds,
    })

    const schoolYearBySemesterId = new Map(
      semesters.map((semester) => [semester.id, semester.schoolYearId])
    )

    return exams.flatMap((exam) => {
      const schoolYearId = schoolYearBySemesterId.get(exam.semesterId)

      if (!schoolYearId) {
        return []
      }

      return {
        ...exam,
        createdAt: exam.createdAt.toISOString(),
        schoolYearId,
        updatedAt: exam.updatedAt.toISOString(),
      }
    })
  }

  public async upsert(input: StudentExamInput[]): Promise<StudentExam['id'][]> {
    if (!input.length) {
      return []
    }

    const existing = await this.ctx.store.studentExams.getAll({
      ids: input.map((item) => item.id),
    })

    const now = new Date()

    const exams = input.map((item): StudentExam => {
      const previous = existing.find((exam) => exam.id === item.id)

      return cleanStudentExam({
        ...item,
        createdAt: previous?.createdAt ?? now,
        updatedAt: now,
      })
    })

    const saved = await this.ctx.store.studentExams.upsert(exams)

    return saved.map((exam) => exam.id)
  }
}
