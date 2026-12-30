import { SystemError } from '@repo/utils'
import { cleanStudentExamComponent } from '#api/library/cleaner/student-exam-component.js'
import type { StudentExamComponent } from '#api/library/entites/student-exam-component/student-exam-component.js'
import { Service } from '../service.js'
import type { StudentExamComponentInput } from './dto/input.js'
import type {
  ListStudentExamComponentArgs,
  StudentExamComponentOutput,
} from './dto/output.js'

export class StudentExamComponentService extends Service {
  public async list(
    input: ListStudentExamComponentArgs
  ): Promise<StudentExamComponentOutput[]> {
    const components = await this.ctx.store.studentExamComponents.getAll(input)

    return components.map((component) => ({
      ...component,
      createdAt: component.createdAt.toISOString(),
      updatedAt: component.updatedAt.toISOString(),
    }))
  }

  public async upsert(
    input: StudentExamComponentInput[]
  ): Promise<StudentExamComponent['id'][]> {
    if (!input.length) {
      return []
    }

    const existing = await this.ctx.store.studentExamComponents.getAll({
      ids: input.map((item) => item.id),
    })

    const existingById = new Map(existing.map((item) => [item.id, item]))

    const now = new Date()

    const components = input.map((item): StudentExamComponent => {
      const previous = existingById.get(item.id)

      if (previous && previous.examSubjectId !== item.examSubjectId) {
        throw new SystemError(
          'Exam component identity does not match',
          'BAD_REQUEST'
        )
      }

      return cleanStudentExamComponent({
        ...item,
        createdAt: previous?.createdAt ?? now,
        updatedAt: now,
      })
    })

    const saved = await this.ctx.store.studentExamComponents.upsert(components)

    return saved.map((component) => component.id)
  }

  public async delete(ids: StudentExamComponent['id'][]): Promise<void> {
    if (ids.length) {
      await this.ctx.store.studentExamComponents.delete(ids)
    }
  }
}
