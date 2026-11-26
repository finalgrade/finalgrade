import { createNanoId, SystemError } from '@repo/utils'
import { cleanSubject } from '#api/library/cleaner/subject.js'
import { Service } from '../service.js'
import type { UpsertSubjectInput } from './dto/input.js'
import type { SubjectOutput } from './dto/output.js'

export class SubjectService extends Service {
  public async list(): Promise<SubjectOutput[]> {
    const subjects = await this.ctx.store.subjects.getAll({
      includeDeleted: true,
    })

    return subjects.map((subject) => ({
      createdAt: subject.createdAt.getTime(),
      curriculumItemId: subject.curriculumItemId,
      deletedAt: subject.deletedAt?.getTime() || null,
      displayName: subject.displayName,
      id: subject.id,
      updatedAt: subject.updatedAt.getTime(),
    }))
  }

  public async upsert(inputs: UpsertSubjectInput[]): Promise<string[]> {
    const curriculumItems = await this.ctx.store.curriculumItems.getAll()

    const now = new Date()

    const subjects = await this.ctx.store.subjects.getAll({
      includeDeleted: true,
    })

    // insert subjects
    const upsertedSubjects = await this.ctx.store.subjects.upsert(
      inputs.map((input) => {
        const curriculumItem = curriculumItems.find(
          (ci) => ci.id === input.curriculumItemId
        )

        if (!curriculumItem) {
          throw new SystemError('Curriculum item not found.', 'NOT_FOUND')
        }

        const existing = subjects.find((s) => s.id === input.id)

        return cleanSubject({
          createdAt: existing?.createdAt || now,
          curriculumItemId: curriculumItem.id,
          deletedAt: input.deletedAt ? now : null,
          displayName: input.displayName || existing?.displayName || '',
          id: existing?.id || input.id || createNanoId(),
          updatedAt: now,
        })
      })
    )

    return upsertedSubjects.map((s) => s.id)
  }
}
