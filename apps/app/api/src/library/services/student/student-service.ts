import { createNanoId } from '@repo/utils'
import { cleanStudent } from '#api/library/cleaner/student.js'
import type { Student } from '#api/library/entites/student/student.js'
import type { UpsertStudentInput } from '#api/library/services/student/dto/input.js'
import type {
  StudentListArgs,
  StudentOutput,
} from '#api/library/services/student/dto/output.js'
import { Service } from '../service.js'

export class StudentService extends Service {
  public async list(input?: StudentListArgs): Promise<StudentOutput[]> {
    const students = await this.ctx.store.students.getAll()

    const filteredStudents = input?.ids
      ? students.filter((t) => input?.ids?.includes(t.id))
      : students

    const result = filteredStudents.map((student) => {
      return {
        active: student.active,
        createdAt: student.createdAt.toISOString(),
        dateOfBirth: student.dateOfBirth,
        firstName: student.firstName,
        id: student.id,
        lastName: student.lastName,
        placeOfBirth: student.placeOfBirth,
        updatedAt: student.updatedAt.toISOString(),
      }
    })

    return result
  }

  public async upsert(inputs: UpsertStudentInput[]): Promise<string[]> {
    const students = await this.ctx.store.students.getAll({
      ids: inputs.map((i) => i.id),
    })

    const studentMap = new Map(students.map((s) => [s.id, s]))

    const now = new Date()

    const upsertedStudents = await this.ctx.store.students.upsert(
      inputs.map((input) => {
        const existing = studentMap.get(input.id)

        return cleanStudent({
          active: input.active ?? existing?.active ?? true,
          createdAt: existing?.createdAt || now,
          dateOfBirth:
            input.dateOfBirth === null
              ? input.dateOfBirth
              : input.dateOfBirth || existing?.dateOfBirth || null,
          deletedAt: null,
          firstName: input.firstName ?? existing?.firstName ?? '',
          id: existing?.id || input.id || createNanoId(),
          lastName: input.lastName ?? existing?.lastName ?? '',
          placeOfBirth:
            input.birthPlace === null
              ? input.birthPlace
              : input.birthPlace || existing?.placeOfBirth || null,
          updatedAt: now,
          userId: existing?.userId ?? null,
        })
      })
    )

    return upsertedStudents.map((s) => s.id)
  }

  public async delete(ids: Student['id'][]): Promise<string[]> {
    await this.ctx.store.students.delete(ids)

    return ids
  }
}
