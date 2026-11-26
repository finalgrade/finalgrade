import { join } from 'node:path'
import { ensureArray, VersionedSchema } from '@repo/utils'
import { ConfigFile } from '@repo/utils/node'
import z from 'zod'
import type { SnapshotStore } from '#api/library/context/stores.js'
import type { SystemContext } from '#api/library/context/system/system-ctx.js'
import { SnapshotSchema } from '#api/library/entites/snapshot/snapshot.js'

export const SnapshotFileSchema = new VersionedSchema(
  'v1',
  z.object({
    snapshots: SnapshotSchema.array(),
  })
)

export const createSnapshotFileStore = (
  systemCtx: SystemContext
): SnapshotStore => {
  const store = new ConfigFile({
    filePath: join(systemCtx.paths.backupSnapshotDir, 'snapshots.json'),
    schema: SnapshotFileSchema,
  })

  return {
    delete: async (input) => {
      await store.write((prev) => {
        return {
          snapshots:
            prev?.snapshots.filter(
              (snapshot) => !ensureArray(input).includes(snapshot.id)
            ) ?? [],
        }
      })
    },
    getAll: async (opts) => {
      const data = await store.read()

      if (!data) {
        return []
      }

      if (!opts?.ids) {
        return data.snapshots
      }

      return data.snapshots.filter((snapshot) =>
        opts.ids?.includes(snapshot.id)
      )
    },
    getById: async (id) => {
      const data = await store.read()
      return data?.snapshots.find((snapshot) => snapshot.id === id) ?? null
    },
    upsert: async (input) => {
      const data = await store.read()
      const snapshots = ensureArray(input)

      if (!data) {
        await store.write({
          snapshots,
        })

        return snapshots
      }

      const result = await store.write((prev) => {
        if (!prev) {
          return {
            snapshots,
          }
        }

        const nextSnapshots = [...prev.snapshots]

        snapshots.forEach((snapshot) => {
          const index = prev.snapshots.findIndex((s) => s.id === snapshot.id)

          if (index !== -1) {
            nextSnapshots[index] = snapshot
          } else {
            nextSnapshots.push(snapshot)
          }
        })

        return {
          snapshots: nextSnapshots,
        }
      })

      return result?.snapshots ?? []
    },
  }
}
