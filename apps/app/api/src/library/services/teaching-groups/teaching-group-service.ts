import { createNanoId } from '@repo/utils'
import { cleanTeachingGroup } from '#api/library/cleaner/teaching-group.js'
import type { TeachingGroup } from '#api/library/entites/teaching-groups/teaching-group.js'
import { Service } from '../service.js'
import type { UpsertTeachingGroupInput } from './dto/input.js'
import type { TeachingGroupOutput } from './dto/output.js'

export class TeachingGroupService extends Service {
  public async list(): Promise<TeachingGroupOutput[]> {
    const teachingGroups = await this.ctx.store.teachingGroups.getAll()

    return teachingGroups.map((teachingGroup) => {
      return {
        createdAt: teachingGroup.createdAt.toISOString(),
        gradeLevels: teachingGroup.gradeLevels,
        id: teachingGroup.id,
        index: teachingGroup.index,
        schoolYearId: teachingGroup.schoolYearId,
        subjectId: teachingGroup.subjectId,
        updatedAt: teachingGroup.updatedAt.toISOString(),
      } satisfies TeachingGroupOutput
    })
  }

  public async upsert(
    inputs: UpsertTeachingGroupInput[]
  ): Promise<TeachingGroup['id'][]> {
    const settings = await this.ctx.store.settings.get()
    const groups = await this.ctx.store.teachingGroups.getAll()

    const groupMap = new Map<TeachingGroup['id'], TeachingGroup>()

    groups.forEach((g) => {
      groupMap.set(g.id, g)
    })

    const upsertedGroups = await this.ctx.store.teachingGroups.upsert(
      inputs.map((input) => {
        const teachingGroupId = input.id || createNanoId<TeachingGroup['id']>()
        const existing = groupMap.get(teachingGroupId)

        const now = new Date()

        return cleanTeachingGroup(
          {
            createdAt: existing?.createdAt ?? now,
            deletedAt: null,
            gradeLevels: input.gradeLevels,
            id: teachingGroupId,
            index: input.index,
            schoolYearId: input.schoolYearId,
            subjectId: input.subjectId,
            updatedAt: now,
          },
          {
            maxGradeLevel: settings.maxGradeLevel,
            minGradeLevel: settings.minGradeLevel,
          }
        )
      })
    )

    return upsertedGroups.map((g) => g.id)
  }

  public async delete(
    ids: TeachingGroup['id'][]
  ): Promise<TeachingGroup['id'][]> {
    const groups = await this.ctx.store.teachingGroups.getAll()

    const groupIds = new Set(groups.map((g) => g.id))

    const filteredIds = ids.filter((id) => groupIds.has(id))

    await this.ctx.store.teachingGroups.delete(filteredIds)

    return filteredIds
  }
}
