import {
  TemplatesManifestV1InputSchema,
  TemplateV1InputSchema,
} from '@repo/api/library/contracts/templates-manifest/v1/manifest.js'
import type z from 'zod'

export const TEMPLATE_CONFIG_FILE_NAME = 'template.config.ts'

export const RELEASES_DIR = 'releases'
export const RELEASE_MANIFEST_FILE_NAME = 'release.json'

export const TemplatesManifestInputSchema = TemplatesManifestV1InputSchema

export type TemplatesManifestInput = z.infer<
  typeof TemplatesManifestInputSchema
>

export const TemplateInputSchema = TemplateV1InputSchema
export type TemplateInput = z.infer<typeof TemplateInputSchema>
