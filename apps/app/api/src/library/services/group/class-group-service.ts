import { createNanoId } from '@repo/utils'
import { cleanClassGroup } from '#api/library/cleaner/class-group.js'
import type { Context } from '#api/library/context/index.js'
import type { ClassGroup } from '#api/library/entites/class-group/class-group.js'
import type { UpsertClassGroupInput } from '#api/library/services/group/dto/input.js'
import type {
  ClassGroupOutput,
  ListClassGroupArgs,
} from '#api/library/services/group/dto/output.js'

export class ClassGroupService {
  public constructor(private ctx: Context) {
    this.ctx = ctx
  }

  public async list(args: ListClassGroupArgs): Promise<ClassGroupOutput[]> {
    const classGroups = await this.ctx.store.classGroups.getAll({
      schoolYearIds: args.schoolYearIds,
    })

    return classGroups.map((cg) => {
      return {
        createdAt: cg.createdAt.toISOString(),
        gradeLevel: cg.gradeLevel,
        id: cg.id,
        index: cg.index,
        schoolYearId: cg.schoolYearId,
        semesterConfig: cg.semesterConfig,
        updatedAt: cg.updatedAt.toISOString(),
      } satisfies ClassGroupOutput
    })
  }

  public async upsert(
    inputs: UpsertClassGroupInput[]
  ): Promise<ClassGroup['id'][]> {
    const groups = await this.ctx.store.classGroups.getAll()

    const groupMap = new Map<ClassGroup['id'], ClassGroup>()

    groups.forEach((g) => {
      groupMap.set(g.id, g)
    })

    const upsertedGroups = await this.ctx.store.classGroups.upsert(
      inputs.map((input) => {
        const classGroupId = input.id || createNanoId<ClassGroup['id']>()
        const existing = groupMap.get(classGroupId)

        const now = new Date()

        return cleanClassGroup({
          createdAt: existing?.createdAt ?? now,
          deletedAt: existing?.deletedAt ?? null,
          gradeLevel: input.gradeLevel,
          id: classGroupId,
          index: input.index,
          schoolYearId: input.schoolYearId,
          semesterConfig: input.semesterConfig,
          updatedAt: now,
        })
      })
    )

    return upsertedGroups.map((g) => g.id)
  }

  public async delete(ids: ClassGroup['id'][]): Promise<ClassGroup['id'][]> {
    const groups = await this.ctx.store.classGroups.getAll()

    const groupIds = new Set(groups.map((g) => g.id))

    const filteredIds = ids.filter((id) => groupIds.has(id))

    await this.ctx.store.classGroups.delete(filteredIds)

    return filteredIds
  }
}
