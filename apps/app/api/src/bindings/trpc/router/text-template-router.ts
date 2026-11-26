import { TextTemplateIdSchema } from '#api/library/entites/text-template/text-template.js'
import { UpsertTextTemplateInputSchema } from '#api/library/services/text-templates/dto/inputs.js'
import { TextTemplateOutputSchema } from '#api/library/services/text-templates/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const textTemplateRouter = t.router({
  delete: publicProcedure
    .input(TextTemplateIdSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.textTemplateService.delete(input)
    }),
  list: publicProcedure
    .output(TextTemplateOutputSchema.array())
    .query(async ({ ctx }) => {
      const { lib } = ctx

      return lib.textTemplateService.list()
    }),

  upsert: publicProcedure
    .input(UpsertTextTemplateInputSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.textTemplateService.upsert(input)
    }),
})
