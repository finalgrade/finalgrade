import { createNanoId, SystemError } from '@repo/utils'
import { cleanCurriculumItem } from '#api/library/cleaner/curriculum-item.js'
import type { Context } from '#api/library/context/index.js'
import type { CurriculumItem } from '#api/library/entites/curriculum-item/curriculum-item.js'
import type { CurriculumItemUpsertInput } from './dto/curriculum-input.js'
import type { CurriculumItemOutput } from './dto/curriculum-output.js'

export class CurriculumItemService {
  public constructor(private ctx: Context) {
    this.ctx = ctx
  }

  public async list(): Promise<CurriculumItemOutput[]> {
    const curriculumItems = await this.ctx.store.curriculumItems.getAll()

    return curriculumItems.map((ci) => {
      return {
        description: ci.description,
        displayName: ci.displayName,
        id: ci.id,
      }
    })
  }

  public async upsert(
    inputs: CurriculumItemUpsertInput[]
  ): Promise<CurriculumItem['id'][]> {
    const curriculumItems = await this.ctx.store.curriculumItems.getAll()

    const now = new Date()

    const upsertedItems = await this.ctx.store.curriculumItems.upsert(
      inputs.map((input) => {
        const existing = curriculumItems.find((ci) => ci.id === input.id)
        const curriculumItemId = existing?.id || input.id || createNanoId()

        return cleanCurriculumItem({
          createdAt: existing?.createdAt ?? now,
          deletedAt: null,
          description: input.description ?? (existing?.description || ''),
          displayName: input.displayName || existing?.displayName || '',
          id: curriculumItemId,
          updatedAt: now,
        })
      })
    )

    return upsertedItems.map((ci) => ci.id)
  }

  public async softDelete(ids: CurriculumItem['id'][]): Promise<void> {
    const curriculumItems = await this.ctx.store.curriculumItems.getAll()

    if (ids.length === 0) {
      return
    }

    await this.ctx.store.curriculumItems.upsert(
      ids.map((id) => {
        const existing = curriculumItems.find((ci) => ci.id === id)

        if (!existing) {
          throw new SystemError('Curriculum item not found', 'NOT_FOUND')
        }

        return {
          ...existing,
          deletedAt: new Date(),
        }
      })
    )
  }

  public async purge(id: CurriculumItem['id']): Promise<void> {
    const curriculumItem = await this.ctx.store.curriculumItems.getById(id)

    if (!curriculumItem) {
      throw new SystemError('Curriculum item not found', 'NOT_FOUND')
    }

    await this.ctx.store.curriculumItems.upsert({
      ...curriculumItem,
      deletedAt: new Date(),
    })

    await this.ctx.store.curriculumItems.delete(id)
  }
}
