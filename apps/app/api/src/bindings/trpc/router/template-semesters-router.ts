import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'
import { UpdateTemplateSemesterInputSchema } from '#api/library/services/template-semesters/dto/input.js'
import { TemplateSemesterOutputSchema } from '#api/library/services/template-semesters/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const templateSemestersRouter = t.router({
  list: publicProcedure
    .input(SchoolYearIdSchema.array())
    .output(TemplateSemesterOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.templateSemesterService.list(input)
    }),

  update: publicProcedure
    .input(UpdateTemplateSemesterInputSchema.array())
    .output(TemplateNameSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.templateSemesterService.update(input)
    }),
})
