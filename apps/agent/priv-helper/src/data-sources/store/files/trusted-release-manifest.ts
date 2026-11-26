import { ReleaseManifestSchema } from '@repo/release-manifest'
import { VersionedSchema } from '@repo/utils'
import { ConfigFile } from '@repo/utils/node'
import z from 'zod'
import { FILE_SYSTEM_ENTRIES } from '../../../library/constant/paths/filesystem-entries.js'
import type { TrustedReleaseManifestStore } from '../../../library/context/stores.js'
import { ensureFileSystemEntry } from '../../../library/helper/create-filesystem-entry.js'

export const TrustedReleaseManifestSchema = new VersionedSchema(
  'v1',
  z.object({
    acceptedAt: z.iso.datetime(),
    highestAcceptedSequence: z.number().int().nonnegative(),
    manifest: z.string(),
  })
)

export const createTrustedReleaseManifestStore =
  async (): Promise<TrustedReleaseManifestStore> => {
    const trustedReleaseManifestFileEntry =
      FILE_SYSTEM_ENTRIES.agent.trustedReleaseManifestFile

    await ensureFileSystemEntry(trustedReleaseManifestFileEntry)

    const trustedManifestFile = new ConfigFile({
      filePath: trustedReleaseManifestFileEntry.path,
      schema: TrustedReleaseManifestSchema,
    })

    return {
      get: async () => {
        const trustedManifestContent = await trustedManifestFile.read()

        if (!trustedManifestContent) {
          return null
        }

        const releaseManifest = ReleaseManifestSchema.fromStore(
          trustedManifestContent.manifest
        )

        return {
          acceptedAt: new Date(trustedManifestContent.acceptedAt),
          highestAcceptedSequence:
            trustedManifestContent.highestAcceptedSequence,
          manifest: releaseManifest,
        }
      },
      set: async (input) => {
        const prev = await trustedManifestFile.read()

        if (
          prev?.highestAcceptedSequence &&
          input.highestAcceptedSequence < prev.highestAcceptedSequence
        ) {
          console.warn(
            `Attempted to set a trusted release manifest with a lower sequence number. Previous: ${prev.highestAcceptedSequence}, New: ${input.highestAcceptedSequence}`
          )
          return
        }

        await trustedManifestFile.write({
          acceptedAt: input.acceptedAt.toISOString(),
          highestAcceptedSequence: input.highestAcceptedSequence,
          manifest: ReleaseManifestSchema.toStore(input.manifest),
        })
      },
    }
  }
