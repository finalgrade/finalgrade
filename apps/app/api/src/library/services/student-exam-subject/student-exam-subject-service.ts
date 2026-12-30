import { SystemError } from '@repo/utils'
import { cleanStudentExamSubject } from '#api/library/cleaner/student-exam-subject.js'
import type { StudentExamSubject } from '#api/library/entites/student-exam-subject/student-exam-subject.js'
import { Service } from '../service.js'
import type { StudentExamSubjectInput } from './dto/input.js'
import type {
  ListStudentExamSubjectArgs,
  StudentExamSubjectOutput,
} from './dto/output.js'

export class StudentExamSubjectService extends Service {
  public async list(
    input: ListStudentExamSubjectArgs
  ): Promise<StudentExamSubjectOutput[]> {
    const subjects = await this.ctx.store.studentExamSubjects.getAll(input)

    return subjects.map((subject) => ({
      ...subject,
      createdAt: subject.createdAt.toISOString(),
      updatedAt: subject.updatedAt.toISOString(),
    }))
  }

  public async upsert(
    input: StudentExamSubjectInput[]
  ): Promise<StudentExamSubject['id'][]> {
    if (!input.length) {
      return []
    }

    const existing = await this.ctx.store.studentExamSubjects.getAll({
      ids: input.map((item) => item.id),
    })

    const exams = await this.ctx.store.studentExams.getAll({
      ids: [
        ...input.map((item) => item.examId),
        ...existing.map((item) => item.examId),
      ],
    })

    const now = new Date()

    const subjects = input.map((item): StudentExamSubject => {
      const previous = existing.find((subject) => subject.id === item.id)
      const target = exams.find((exam) => exam.id === item.examId)

      if (!target) {
        throw new SystemError('Exam not found', 'NOT_FOUND')
      }

      return cleanStudentExamSubject({
        ...item,
        createdAt: previous?.createdAt ?? now,
        updatedAt: now,
      })
    })

    const saved = await this.ctx.store.studentExamSubjects.upsert(subjects)

    return saved.map((subject) => subject.id)
  }

  public async delete(ids: StudentExamSubject['id'][]): Promise<void> {
    if (ids.length) {
      await this.ctx.store.studentExamSubjects.delete(ids)
    }
  }
}
