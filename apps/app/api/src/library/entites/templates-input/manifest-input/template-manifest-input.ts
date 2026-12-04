import z from 'zod'
import { fromManifestV1 } from '../../../contracts/templates-manifest/v1/from-manifest-input.js'
import { TemplatesManifestV1InputSchema } from '../../../contracts/templates-manifest/v1/manifest.js'
import type { TemplatesManifest } from '../templates-manifest.js'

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
