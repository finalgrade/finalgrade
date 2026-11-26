import { SnapshotIdSchema } from '#api/library/entites/snapshot/snapshot.js'
import {
  CreateSnapshotInputSchema,
  UpdateSnapshotInputSchema,
} from '#api/library/services/snapshot/dto/input.js'
import {
  RestoreSnapshotOutputSchema,
  SnapshotOutputSchema,
} from '#api/library/services/snapshot/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const snapshotRouter = t.router({
  create: publicProcedure
    .input(CreateSnapshotInputSchema)
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.snapshotService.create(input)
    }),
  delete: publicProcedure
    .input(SnapshotIdSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.snapshotService.delete(input)
    }),
  list: publicProcedure
    .output(SnapshotOutputSchema.array())
    .query(async ({ ctx }) => {
      const { lib } = ctx

      return await lib.snapshotService.list()
    }),
  restore: publicProcedure
    .input(SnapshotIdSchema)
    .output(RestoreSnapshotOutputSchema)
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.snapshotService.restore(input)
    }),
  update: publicProcedure
    .input(UpdateSnapshotInputSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.snapshotService.update(input)
    }),
})
