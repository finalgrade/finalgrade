import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { ClassGroupReportListOutputSchema } from '#api/library/services/document/dto/output/report-output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const documentRouter = t.router({
  getClassGroupReportList: publicProcedure
    .input(SchoolYearIdSchema)
    .output(ClassGroupReportListOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.documentService.getClassGroupList(input)
    }),
})
