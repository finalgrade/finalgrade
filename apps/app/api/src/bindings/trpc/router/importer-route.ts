import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { FormDataSchema } from '#api/library/helper/schema.js'
import {
  ImportDataInputSchema,
  type ParseImporterFileInput,
  ParseImporterFileInputSchema,
} from '#api/library/services/import/dto/input.js'
import {
  ImporterExistingDataOutputSchema,
  ImportParsingOutputSchema,
} from '#api/library/services/import/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const importerRouter = t.router({
  baseData: publicProcedure
    .input(SchoolYearIdSchema)
    .output(ImporterExistingDataOutputSchema)
    .query(async (opts) => {
      return opts.ctx.lib.importService.getImporterBaseData(opts.input)
    }),
  performImport: publicProcedure
    .input(ImportDataInputSchema)
    .mutation(async (opts) => {
      return opts.ctx.lib.importService.performImport(opts.input)
    }),
  upload: publicProcedure
    .input(FormDataSchema)
    .output(ImportParsingOutputSchema)
    .mutation(async (opts) => {
      const file = opts.input.get('file')

      const input = ParseImporterFileInputSchema.parse({
        file: file as ParseImporterFileInput['file'],
        schoolYearId: Number(
          opts.input.get('schoolYearId')
        ) as ParseImporterFileInput['schoolYearId'],
        type: opts.input.get('type') as ParseImporterFileInput['type'],
      } satisfies ParseImporterFileInput)

      return opts.ctx.lib.importService.parseImporterFile(input)
    }),
})
