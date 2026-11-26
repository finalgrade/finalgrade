import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { UpsertClassGroupInputSchema } from '#api/library/services/group/dto/input.js'
import {
  ClassGroupOutputSchema,
  ListClassGroupArgsSchema,
} from '#api/library/services/group/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const classGroupRouter = t.router({
  delete: publicProcedure
    .input(ClassGroupIdSchema.array())
    .output(ClassGroupIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.classGroupService.delete(input)
    }),
  list: publicProcedure
    .input(ListClassGroupArgsSchema)
    .output(ClassGroupOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      const allGroups = await lib.classGroupService.list(input)

      return allGroups
    }),

  upsert: publicProcedure
    .input(UpsertClassGroupInputSchema.array())
    .output(ClassGroupIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.classGroupService.upsert(input)
    }),
})
