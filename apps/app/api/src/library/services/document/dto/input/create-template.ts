import { z } from 'zod'

export const CreateDocumentTemplateInputSchema = z.object({
  title: z.string().optional(),
})

export type CreateDocumentTemplateInput = z.infer<
  typeof CreateDocumentTemplateInputSchema
>
