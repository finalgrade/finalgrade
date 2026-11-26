import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { CreateSchoolYearInputSchema } from '#api/library/services/school-year/dto/input.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const schoolYearRouter = t.router({
  create: publicProcedure
    .input(CreateSchoolYearInputSchema)
    .output(SchoolYearIdSchema)
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.schoolYearService.createSchoolYear(input)
    }),
})
