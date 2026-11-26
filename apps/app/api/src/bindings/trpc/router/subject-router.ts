import { z } from 'zod'
import { UpsertSubjectInputSchema } from '#api/library/services/subjects/dto/input.js'
import { SubjectOutputSchema } from '#api/library/services/subjects/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const subjectRouter = t.router({
  list: publicProcedure
    .output(SubjectOutputSchema.array())
    .query(async ({ ctx }) => {
      const { lib } = ctx

      const allTeacher = await lib.subjectService.list()

      return allTeacher
    }),

  upsert: publicProcedure
    .input(UpsertSubjectInputSchema.array())
    .output(z.string().array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.subjectService.upsert(input)
    }),
})
