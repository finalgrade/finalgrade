import { SystemError } from '@repo/utils'
import { cleanStudentSubjectSemester } from '#api/library/cleaner/student-subject-semester.js'
import { createStudentSubjectSemesterId } from '#api/library/entites/student-subject-semester/student-subject-semester-id.js'
import { Service } from '../service.js'
import type { StudentSubjectSemesterInput } from './dto/input.js'
import type {
  ListStudentSubjectSemesterArgs,
  StudentSubjectSemesterOutput,
} from './dto/output.js'

export class StudentSubjectSemesterService extends Service {
  public async list(
    input: ListStudentSubjectSemesterArgs
  ): Promise<StudentSubjectSemesterOutput[]> {
    const studentSubjectSemesters =
      await this.ctx.store.studentSubjectSemesters.getAll({
        semesterIds: input.semesterIds,
        studentIds: input.studentIds,
        subjectIds: input.subjectIds,
      })

    return studentSubjectSemesters.map((studentSubjectSemester) => ({
      ...studentSubjectSemester,
      createdAt: studentSubjectSemester.createdAt.toISOString(),
      updatedAt: studentSubjectSemester.updatedAt.toISOString(),
    }))
  }

  public async upsert(
    inputs: StudentSubjectSemesterInput[]
  ): Promise<StudentSubjectSemesterOutput[]> {
    const now = new Date()

    const sessionUser = this.getSessionUser()

    if (!sessionUser) {
      throw new SystemError('User not found in request context', 'BAD_REQUEST')
    }

    const studentSubjectSemesters =
      await this.ctx.store.studentSubjectSemesters.getAll({
        semesterIds: inputs.map((i) => i.semesterId),
        studentIds: inputs.map((i) => i.studentId),
        subjectIds: inputs.map((i) => i.subjectId),
      })

    const studentSubjectSemesterMap = new Map(
      studentSubjectSemesters.map((g) => [g.id, g])
    )

    const upsertedStudentSubjectSemesters =
      await this.ctx.store.studentSubjectSemesters.upsert(
        inputs.map((input) => {
          const id = createStudentSubjectSemesterId({
            semesterId: input.semesterId,
            studentId: input.studentId,
            subjectId: input.subjectId,
          })

          const existing = studentSubjectSemesterMap.get(id)

          return cleanStudentSubjectSemester({
            ...input,
            ...existing,
            achievementLevel: input.achievementLevel,
            createdAt: existing?.createdAt ?? now,
            grades: input.grades,
            id,
            updatedAt: now,
          })
        })
      )

    return upsertedStudentSubjectSemesters.map((grade) => ({
      ...grade,
      createdAt: grade.createdAt.toISOString(),
      updatedAt: grade.updatedAt.toISOString(),
    }))
  }
}
