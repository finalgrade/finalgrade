import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'
import { UpsertTeachingGroupInputSchema } from '#api/library/services/teaching-groups/dto/input.js'
import { TeachingGroupOutputSchema } from '#api/library/services/teaching-groups/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const teachingGroupRouter = t.router({
  delete: publicProcedure
    .input(TeachingGroupIdSchema.array())
    .output(TeachingGroupIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.teachingGroupService.delete(input)
    }),
  list: publicProcedure
    .output(TeachingGroupOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      const allGroups = await lib.teachingGroupService.list()

      return allGroups
    }),

  upsert: publicProcedure
    .input(UpsertTeachingGroupInputSchema.array())
    .output(TeachingGroupIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.teachingGroupService.upsert(input)
    }),
})
