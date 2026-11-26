import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { UpsertSemesterInputSchema } from '#api/library/services/semesters/dto/input.js'
import { SemesterOutputSchema } from '#api/library/services/semesters/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const semesterRouter = t.router({
  delete: publicProcedure
    .input(SemesterIdSchema.array())
    .output(SemesterIdSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.semesterService.delete(input)
    }),
  list: publicProcedure
    .output(SemesterOutputSchema.array())
    .query(async ({ ctx }) => {
      const { lib } = ctx

      return lib.semesterService.list()
    }),
  upsert: publicProcedure
    .input(UpsertSemesterInputSchema.array())
    .output(SemesterIdSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.semesterService.upsert(input)
    }),
})
