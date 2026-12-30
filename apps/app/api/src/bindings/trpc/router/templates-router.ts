import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'
import { UpdateTemplateInputSchema } from '#api/library/services/templates/dto/input.js'
import {
  GetTemplateContentArgsSchema,
  TemplateContentOutputSchema,
  TemplateOutputSchema,
} from '#api/library/services/templates/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const templatesRouter = t.router({
  getTemplateContent: publicProcedure
    .input(GetTemplateContentArgsSchema)
    .output(TemplateContentOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.templateService.getTemplateContent(input)
    }),
  list: publicProcedure
    .input(SchoolYearIdSchema.array())
    .output(TemplateOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.templateService.list(input)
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
