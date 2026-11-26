import { z } from 'zod'
import { TemplateNameSchema } from '#api/library/entites/templates/template.js'

export const GetReportDocumentInputSchema = z.object({
  templateName: TemplateNameSchema,
})

export type GetReportDocumentInput = z.infer<
  typeof GetReportDocumentInputSchema
>

export const ReportDocumentOutputSchema = z.object({
  css: z.string(),
  name: TemplateNameSchema,
  pageSize: z.object({
    heightMm: z.number(),
    widthMm: z.number(),
  }),
  pages: z.array(z.string()),
})

export type ReportDocumentOutput = z.infer<typeof ReportDocumentOutputSchema>
