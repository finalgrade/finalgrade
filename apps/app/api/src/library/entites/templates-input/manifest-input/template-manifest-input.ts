import z from 'zod'
import type { TemplatesManifest } from '../templates-manifest.js'
import { fromManifestV1 } from './v1/from-manifest-input.js'
import { TemplatesManifestV1InputSchema } from './v1/manifest.js'

export const TemplateManifestInputSchema = z.union([
  TemplatesManifestV1InputSchema,
])

type TemplateManifestInput = z.infer<typeof TemplateManifestInputSchema>

export const fromTemplatesManifestInput = (
  input: TemplateManifestInput
): TemplatesManifest => {
  if (input.manifestVersion === 'v1') {
    return fromManifestV1(input)
  }

  throw new Error(
    `There is no handler for manifest schema version "${input.manifestVersion}"`
  )
}
