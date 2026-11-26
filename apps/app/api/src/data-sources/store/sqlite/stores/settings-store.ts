import { mergeDefaults } from '@repo/utils'
import type { SettingsStore } from '#api/library/context/stores.js'
import {
  DEFAULT_SETTINGS,
  type Settings,
} from '#api/library/entites/settings/settings.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  SettingsDataSchema,
  type SqliteSettings,
} from '../schema/evergreen/settings.js'

const mapSettings = (row: SqliteSettings | undefined): Settings => {
  const storedSettings = row
    ? SettingsDataSchema.fromStore(row.data)
    : SettingsDataSchema.fromStore(
        JSON.stringify({ data: { settings: {} }, schemaVersion: 'v1' })
      )

  const settingsValue = storedSettings.settings

  if (!settingsValue) {
    return DEFAULT_SETTINGS
  }

  return mergeDefaults(DEFAULT_SETTINGS, settingsValue)
}

export const createSettingsStore = (db: KyselyDbConnection) => {
  const settingsStore: SettingsStore = {
    get: async () => {
      const row = await db.selectFrom('settings').selectAll().executeTakeFirst()
      return mapSettings(row)
    },
    update: async (nextSettings) => {
      const now = Date.now()
      const existing = await db
        .selectFrom('settings')
        .selectAll()
        .executeTakeFirst()
      const row = await db
        .insertInto('settings')
        .values({
          createdAt: new Date(existing?.createdAt ?? now).getTime(),
          data: SettingsDataSchema.toStore({
            settings: nextSettings,
          }),
          id: existing?.id ?? 1,
          updatedAt: new Date(now).getTime(),
        })
        .onConflict((oc) =>
          oc.column('id').doUpdateSet({
            data: (eb) => eb.ref('excluded.data'),
            updatedAt: (eb) => eb.ref('excluded.updatedAt'),
          })
        )
        .returningAll()
        .executeTakeFirst()
      if (!row) {
        throw new Error('Failed to upsert settings')
      }
      return mapSettings(row)
    },
  }
  return settingsStore
}
