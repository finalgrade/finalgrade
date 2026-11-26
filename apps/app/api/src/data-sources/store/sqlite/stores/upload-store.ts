import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { UploadStore } from '#api/library/context/stores.js'
import { UploadContentTypeSchema } from '#api/library/entites/uploads/content-type.js'
import type { Upload } from '#api/library/entites/uploads/upload.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteUpload,
  UploadDataSchema,
} from '../schema/evergreen/uploads.js'

export const mapUploadSqliteData = (row: SqliteUpload): Upload => {
  const data = UploadDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)

  return {
    content: UploadContentTypeSchema.parse(data.content),
    createdAt,
    displayName: data.displayName,
    extension: row.extension,
    filePath: row.filePath,
    id: row.id as Upload['id'],
    mimeType: row.mimeType,
    originalName: data.originalName,
    SHA256Checksum: data.SHA256Checksum,
    sizeBytes: row.sizeBytes,
    updatedAt,
    userId: row.userId as Upload['userId'],
  }
}

export const createUploadStore = (db: KyselyDbConnection) => {
  const uploadStore: UploadStore = {
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('uploads')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('uploads').selectAll()
      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }
      const rows = await query.execute()
      return rows.map(mapUploadSqliteData)
    },
    getById: async (id) => {
      const row = await db
        .selectFrom('uploads')
        .selectAll()
        .where('id', '=', id)
        .executeTakeFirst()
      return row ? mapUploadSqliteData(row) : null
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('uploads')
            .values(
              batch.map((u) => ({
                createdAt: (u.createdAt ?? new Date()).getTime(),
                data: UploadDataSchema.toStore({
                  content: u.content,
                  displayName: u.displayName,
                  originalName: u.originalName,
                  SHA256Checksum: u.SHA256Checksum,
                }),
                extension: u.extension,
                filePath: u.filePath,
                id: u.id,
                mimeType: u.mimeType,
                sizeBytes: u.sizeBytes,
                updatedAt: Date.now(),
                userId: u.userId,
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
                extension: (eb) => eb.ref('excluded.extension'),
                filePath: (eb) => eb.ref('excluded.filePath'),
                mimeType: (eb) => eb.ref('excluded.mimeType'),
                sizeBytes: (eb) => eb.ref('excluded.sizeBytes'),
                updatedAt: (eb) => eb.ref('excluded.updatedAt'),
                userId: (eb) => eb.ref('excluded.userId'),
              })
            )
            .returningAll()
            .execute()
        }
      )
      return rows.map(mapUploadSqliteData)
    },
  }
  return uploadStore
}
