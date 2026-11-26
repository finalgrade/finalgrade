import {
  createCollection,
  eq,
  localStorageCollectionOptions,
  useLiveQuery,
} from '@tanstack/react-db'
import z from 'zod'

export const SESSION_PREFERENCES_ID = 'app-user-preferences'

const UserSessionPreferenceSchema = z.object({
  activeSchoolYearId: z.number().nullable().catch(null),
  id: z.literal(SESSION_PREFERENCES_ID).catch(SESSION_PREFERENCES_ID),
  isSidebarCollapsed: z.boolean().catch(false),
  isSidebarOpen: z.boolean().catch(false),
})

export type UserSessionPreferences = z.infer<typeof UserSessionPreferenceSchema>

const USER_SESSION_PREFERENCES_DEFAULT: UserSessionPreferences =
  UserSessionPreferenceSchema.parse({})

export const userSessionPreferencesCollection = createCollection(
  localStorageCollectionOptions({
    getKey: (item) => item.id,
    id: SESSION_PREFERENCES_ID,
    schema: UserSessionPreferenceSchema,
    storage: sessionStorage,
    storageKey: 'app-user-preferences',
  })
)

export const useSessionPreferences = (): UserSessionPreferences => {
  const { data: prefs } = useLiveQuery({
    query: (q) =>
      q
        .from({ sn: userSessionPreferencesCollection })
        .where(({ sn }) => eq(sn.id, SESSION_PREFERENCES_ID))
        .findOne(),
    queryKey: ['session-preferences'],
  })

  return prefs ?? USER_SESSION_PREFERENCES_DEFAULT
}

// we want to ensure that the return type of the update function is a subset of the original type
// with no extra props to prevent bugs
type ExactPartial<T, U extends Partial<T>> = U &
  Record<Exclude<keyof U, keyof T>, never>

export const updateSessionPreferences = <
  TUpdate extends Partial<UserSessionPreferences>,
>(
  fn: (
    old: UserSessionPreferences
  ) => ExactPartial<UserSessionPreferences, TUpdate>
) => {
  const prefs = userSessionPreferencesCollection.get(SESSION_PREFERENCES_ID)

  if (!prefs) {
    userSessionPreferencesCollection.insert({
      ...USER_SESSION_PREFERENCES_DEFAULT,
      ...fn(USER_SESSION_PREFERENCES_DEFAULT),
    })
    return
  }

  userSessionPreferencesCollection.update(SESSION_PREFERENCES_ID, (draft) => {
    const newPrefs = fn({ ...draft })
    Object.assign(draft, newPrefs)
  })
}
