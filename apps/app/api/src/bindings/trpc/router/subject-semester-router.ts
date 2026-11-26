import { z } from 'zod'
import {
  SubjectSemesterDeleteInputSchema,
  SubjectSemesterUpsertInputSchema,
} from '#api/library/services/subject-semester/dto/input.js'
import { SubjectSemesterOutputSchema } from '#api/library/services/subject-semester/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const subjectSemesterRouter = t.router({
  delete: publicProcedure
    .input(SubjectSemesterDeleteInputSchema.array())
    .mutation(async ({ ctx, input }) => {
      await ctx.lib.subjectSemesterService.delete(input)
    }),

  list: publicProcedure
    .output(SubjectSemesterOutputSchema.array())
    .query(async ({ ctx }) => {
      return ctx.lib.subjectSemesterService.list()
    }),

  upsert: publicProcedure
    .input(SubjectSemesterUpsertInputSchema.array())
    .output(z.string().array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.subjectSemesterService.upsert(input)
    }),
})
