import { z } from 'zod'
import { PaginationInputSchema } from '#api/library/dtos/utils/pagination/getPaginatedResults.js'
import { UserIdSchema } from '#api/library/entites/user/user.js'
import {
  UpdatePasswordInputSchema,
  UpsertUserInputSchema,
} from '#api/library/services/user/inputs/user-input.js'
import { UserOutputSchema } from '#api/library/services/user/outputs/user.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const userRouter = t.router({
  delete: publicProcedure
    .input(UserIdSchema.array())
    .output(UserIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.userService.delete(input)
    }),
  list: publicProcedure
    .input(PaginationInputSchema.optional())
    .output(UserOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.userService.list()
    }),

  resetPassword: publicProcedure
    .input(UserIdSchema)
    .output(z.string())
    .mutation(({ ctx, input }) => {
      const { lib } = ctx

      return lib.userService.resetPassword(input)
    }),

  updatePassword: publicProcedure
    .input(UpdatePasswordInputSchema)
    .output(z.boolean())
    .mutation(({ ctx, input }) => {
      const { lib } = ctx

      return lib.userService.updatePassword(input)
    }),

  upsert: publicProcedure
    .input(UpsertUserInputSchema.array())
    .output(UserIdSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.userService.upsert(input)
    }),
})
