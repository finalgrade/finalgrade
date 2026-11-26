import { createQueryKeyStore } from '@lukemorales/query-key-factory'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { ListRecoveryItemsOutput } from '@repo/api/library/services/item-recovery/dto/output.js'
import type { SessionOutput } from '@repo/api/library/services/sessions/dto/output.js'
import type { PublicSettingsOutput } from '@repo/api/library/services/settings/output/settings.js'
import type {
  CheckForUpdateOutput,
  LicenseOutput,
} from '@repo/api/library/services/system/dto/output.js'
import { trpc } from './adapters/trpc.js'

export const queryKeys = createQueryKeyStore({
  itemRecovery: {
    list: (schoolYearId: SchoolYearId) => ({
      queryFn: async (): Promise<ListRecoveryItemsOutput> => {
        return trpc.itemRecovery.list.query(schoolYearId)
      },
      queryKey: ['item-recovery', schoolYearId],
    }),
  },
  session: {
    my: {
      queryFn: async (): Promise<SessionOutput | null> => {
        return trpc.sessions.getMySession.query()
      },
      queryKey: ['my'],
    },
  },
  settings: {
    public: {
      queryFn: async (): Promise<PublicSettingsOutput> => {
        const data = await trpc.settings.getPublic.query()
        return data
      },
      queryKey: ['public-settings'],
    },
  },
  system: {
    license: {
      queryFn: async (): Promise<LicenseOutput> => {
        return trpc.system.getLicense.query()
      },
      queryKey: ['license'],
    },
  },
})
