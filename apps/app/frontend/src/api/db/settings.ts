import type { Settings } from '@repo/api/library/entites/settings/settings.js'
import { SettingsOutputSchema } from '@repo/api/library/services/settings/output/settings.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import {
  BasicIndex,
  createCollection,
  eq,
  useLiveQuery,
} from '@tanstack/react-db'
import z from 'zod'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'

const SETTINGS_ID = 'settings'

export const settingsCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'settings',
    onUpdate: async ({ transaction }) => {
      const updatedSettings = transaction.mutations.find(
        (mutation) => mutation.modified.id === SETTINGS_ID
      )?.modified.payload

      if (!updatedSettings) {
        return
      }

      await trpc.settings.update.mutate(updatedSettings)
      await settingsCollection.utils.refetch()
    },
    queryClient,
    queryFn: async () => {
      const response = await trpc.settings.getAll.query()
      return [{ id: SETTINGS_ID, payload: response }]
    },
    queryKey: ['settings'],
    schema: z.object({
      id: z.string(),
      payload: SettingsOutputSchema,
    }),
  })
)

export const useSettings = (): Settings | null => {
  const { data } = useLiveQuery((q) =>
    q
      .from({
        s: settingsCollection,
      })
      .where(({ s }) => eq(s.id, SETTINGS_ID))
      .findOne()
  )

  return data?.payload || null
}

export const updateSettings = (settings: Partial<Settings>) => {
  return settingsCollection.update(SETTINGS_ID, (draft) => {
    draft.payload = {
      ...draft.payload,
      ...settings,
    }
  })
}

export const getSettingsFromCollection = (): Settings | null => {
  return settingsCollection.get(SETTINGS_ID)?.payload || null
}
