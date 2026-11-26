import { TRPCError } from '@trpc/server'
import { AssessmentIdSchema } from '#api/library/entites/assessment/assessment.js'
import { UpsertAssessmentInputSchema } from '#api/library/services/assessment/dto/input.js'
import {
  AssessmentOutputSchema,
  ListAssessmentArgsSchema,
} from '#api/library/services/assessment/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const assessmentRouter = t.router({
  delete: publicProcedure
    .input(AssessmentIdSchema.array())
    .output(AssessmentIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.assessmentService.delete(input)
    }),

  get: publicProcedure
    .input(AssessmentIdSchema)
    .output(AssessmentOutputSchema)
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      const assessment = await lib.assessmentService.getById(input)

      if (assessment) {
        return assessment
      }

      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'There is no assessment with the given id',
      })
    }),
  list: publicProcedure
    .input(ListAssessmentArgsSchema)
    .output(AssessmentOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.assessmentService.list(input)
    }),

  upsert: publicProcedure
    .input(UpsertAssessmentInputSchema.array())
    .output(AssessmentIdSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx
      return lib.assessmentService.upsert(input)
    }),
})
