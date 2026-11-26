import { cleanCourseConfig } from '#api/library/cleaner/course-config.js'
import type { Context } from '#api/library/context/index.js'
import { createCourseConfigId } from '#api/library/entites/course-config/group-config-id.js'
import type { CourseConfigInput } from './dto/input.js'
import type { CourseConfigOutput, ListCourseConfigArgs } from './dto/output.js'

export class CourseConfigService {
  public constructor(private ctx: Context) {
    this.ctx = ctx
  }

  public async list(
    input: ListCourseConfigArgs
  ): Promise<CourseConfigOutput[]> {
    const courseConfigs = await this.ctx.store.courseConfigs.getAll({
      schoolYearIds: [input.schoolYearId],
    })

    return courseConfigs.map((courseConfig) => ({
      ...courseConfig,
      createdAt: courseConfig.createdAt.toISOString(),
      updatedAt: courseConfig.updatedAt.toISOString(),
    }))
  }

  public async upsert(
    inputs: CourseConfigInput[]
  ): Promise<CourseConfigOutput[]> {
    const now = new Date()

    const classGroupIds = inputs
      .map((i) => i.classGroupId)
      .filter((d) => d !== null)

    const teachingGroupIds = inputs
      .map((i) => i.teachingGroupId)
      .filter((d) => d !== null)

    const courseConfigs = await this.ctx.store.courseConfigs.getAll({
      classGroupIds: classGroupIds.length > 0 ? classGroupIds : undefined,
      schoolYearIds: inputs.map((i) => i.schoolYearId),
      subjectIds: inputs.map((i) => i.subjectId),
      teachingGroupIds:
        teachingGroupIds.length > 0 ? teachingGroupIds : undefined,
    })

    const courseConfigMap = new Map(courseConfigs.map((g) => [g.id, g]))

    const upsertedCourseConfigs = await this.ctx.store.courseConfigs.upsert(
      inputs.map((input) => {
        const id = createCourseConfigId({
          groupId: input.classGroupId ?? input.teachingGroupId,
          schoolYearId: input.schoolYearId,
          subjectId: input.subjectId,
          type: input.classGroupId ? 'classGroup' : 'teachingGroup',
        })

        const existing = courseConfigMap.get(id)

        return cleanCourseConfig({
          ...input,
          ...existing,
          createdAt: existing?.createdAt ?? now,
          id,
          settings: input.settings,
          updatedAt: now,
        })
      })
    )

    return upsertedCourseConfigs.map((courseConfig) => ({
      ...courseConfig,
      createdAt: courseConfig.createdAt.toISOString(),
      updatedAt: courseConfig.updatedAt.toISOString(),
    }))
  }
}
