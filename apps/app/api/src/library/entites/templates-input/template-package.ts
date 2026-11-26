import type { Brand } from '@repo/utils'
import z from 'zod'

export const TemplatesPackageNameSchema = z
  .string()
  .min(1)
  .transform((id) => id as TemplatesPackage['name'])

export interface TemplatesPackage {
  rootDir: string // root directory of the template package
  name: Brand<string, 'template-package'>
  version: string
  description: string
  files: {
    style: string
  }
}
