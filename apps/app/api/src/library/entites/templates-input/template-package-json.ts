import z from 'zod'
import { TemplatesPackageNameSchema } from './template-package.js'

export const TemplatePackageJsonSchema = z.object({
  description: z.string(),
  name: TemplatesPackageNameSchema,
  version: z.string(),
})

export type TemplatePackageJson = z.infer<typeof TemplatePackageJsonSchema>
