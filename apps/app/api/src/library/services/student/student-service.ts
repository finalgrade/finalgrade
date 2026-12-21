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
        birthCountry: student.birthCountry,
        birthDate: student.birthDate,
        birthPlace: student.birthPlace,
        createdAt: student.createdAt.toISOString(),
        firstName: student.firstName,
        id: student.id,
        lastName: student.lastName,
        nationality: student.nationality,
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
          birthCountry:
            input.birthCountry === null
              ? input.birthCountry
              : input.birthCountry || existing?.birthCountry || null,
          birthDate:
            input.birthDate === null
              ? input.birthDate
              : input.birthDate || existing?.birthDate || null,
          birthPlace:
            input.birthPlace === null
              ? input.birthPlace
              : input.birthPlace || existing?.birthPlace || null,
          createdAt: existing?.createdAt || now,
          deletedAt: null,
          firstName: input.firstName ?? existing?.firstName ?? '',
          id: existing?.id || input.id || createNanoId(),
          lastName: input.lastName ?? existing?.lastName ?? '',
          nationality:
            input.nationality === null
              ? input.nationality
              : input.nationality || existing?.nationality || null,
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
