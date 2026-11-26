import type { UpsertCalculationSettingsInput } from '@repo/api/library/services/calculation-settings/dto/inputs.js'
import {
  type CalculationSettingOutput,
  CalculationSettingOutputSchema,
} from '@repo/api/library/services/calculation-settings/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import {
  BasicIndex,
  createCollection,
  type MutationFn,
} from '@tanstack/react-db'
import { partition } from 'remeda'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'
import { STALE_TIME } from '../const.js'

const mutationFn: MutationFn<CalculationSettingOutput> = async ({
  transaction,
}) => {
  const [, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (upserts.length) {
    await trpc.calculationSettings.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          config: modified.config,
          displayName: modified.displayName,
          gradeScaleId: modified.gradeScaleId,
          id: modified.id,
        } satisfies UpsertCalculationSettingsInput
      })
    )
  }

  await calculationSettingsCollection.utils.refetch()
}

export const calculationSettingsCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'calculation-settings',
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      return trpc.calculationSettings.list.query()
    },
    queryKey: ['calculation-settings'],
    schema: CalculationSettingOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

calculationSettingsCollection.createIndex((row) => row.id)
