import { cleanTeacher } from '#api/library/cleaner/teacher.js'
import type { Teacher } from '#api/library/entites/teacher/teacher.js'
import type { UpsertTeacherInput } from '#api/library/services/teacher/inputs/teacher.js'
import type {
  TeacherListArgs,
  TeacherOutput,
} from '#api/library/services/teacher/outputs/teacher.js'
import { Service } from '../service.js'

export class TeacherService extends Service {
  public async list(input?: TeacherListArgs): Promise<TeacherOutput[]> {
    const teachers = await this.ctx.store.teachers.getAll()

    const filteredTeachers = input?.ids
      ? teachers.filter((t) => input?.ids?.includes(t.id))
      : teachers

    return filteredTeachers.map((teacher) => ({
      ...teacher,
      createdAt: teacher?.createdAt.toISOString(),
      updatedAt: teacher?.updatedAt.toISOString(),
    }))
  }

  public async upsert(inputs: UpsertTeacherInput[]): Promise<string[]> {
    const existingTeachers = await this.ctx.store.teachers.getAll({
      ids: inputs.map((i) => i.id),
    })

    const upsertedTeachers = await this.ctx.store.teachers.upsert(
      inputs.map((input) => {
        const existing = existingTeachers.find((t) => t.id === input.id)
        const now = new Date()

        return cleanTeacher({
          academicTitle: input.academicTitle ?? existing?.academicTitle ?? '',
          alias: input.alias ?? existing?.alias ?? [],
          createdAt: existing?.createdAt || now,
          deletedAt: null,
          firstName: input.firstName || existing?.firstName || '',
          id: input.id,
          lastName: input.lastName || existing?.lastName || '',
          salutation: input.salutation || existing?.salutation,
          subjectIds: input.subjectIds || existing?.subjectIds || [],
          updatedAt: now,
          userId: input.userId ?? existing?.userId ?? null,
        })
      })
    )

    return upsertedTeachers.map((t) => t.id)
  }

  public async delete(ids: Teacher['id'][]): Promise<void> {
    await this.ctx.store.teachers.delete(ids)
  }
}
