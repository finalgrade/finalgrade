import { CalVerSchema, VersionedSchema } from '@repo/utils'
import z from 'zod'
import { NPM_PACKAGE_NAME } from '../constants/npm.js'

export const ReleaseManifestSchema = new VersionedSchema(
  'v1',
  z
    .object({
      generatedAt: z.iso.datetime(),
      releases: z.array(
        z.object({
          appContractId: z.number().int().positive(),
          integrity: z.string(),
          name: z.literal(NPM_PACKAGE_NAME),
          version: CalVerSchema,
        })
      ),
      sequence: z.number().int().nonnegative(),
    })
    .strict()
)

export type ReleaseManifest = z.infer<
  typeof ReleaseManifestSchema.currentSchema
>

export const SignedReleaseManifestSchema = new VersionedSchema(
  'v1',
  z
    .object({
      signature: z
        .object({
          algorithm: z.enum(['ml-dsa-65']),
          value: z.string(),
        })
        .strict(),
      signed: z.string(),
    })
    .strict()
)

export type SignedReleaseManifest = z.infer<
  typeof SignedReleaseManifestSchema.currentSchema
>

export const TrustedReleasesFileSchema = new VersionedSchema(
  'v1',
  z.object({
    createdAt: z.iso.datetime(),
    releases: z
      .object({
        appContractId: z.number().int().positive(),
        integrity: z.string(),
        name: z.literal(NPM_PACKAGE_NAME),
        version: CalVerSchema,
      })
      .array(),
    sequence: z.number().int().nonnegative(),
  })
)

export type TrustedReleasesFile = z.infer<
  typeof TrustedReleasesFileSchema.currentSchema
>
