import { TemplateNameSchema } from '#api/library/entites/templates/template.js'
import { UpdateTemplateInputSchema } from '#api/library/services/templates/dto/input.js'
import {
  TemplateContentOutputSchema,
  TemplateOutputSchema,
} from '#api/library/services/templates/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const templatesRouter = t.router({
  getTemplateContent: publicProcedure
    .input(TemplateNameSchema.array())
    .output(TemplateContentOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.templateService.getTemplateContent(input)
    }),
  list: publicProcedure
    .output(TemplateOutputSchema.array())
    .query(async ({ ctx }) => {
      const { lib } = ctx

      return lib.templateService.list()
    }),

  reloadTemplates: publicProcedure.mutation(({ ctx }) => {
    return ctx.lib.templateService.refreshTemplateList()
  }),

  update: publicProcedure
    .input(UpdateTemplateInputSchema.array())
    .output(TemplateNameSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.templateService.update(input)
    }),
})
