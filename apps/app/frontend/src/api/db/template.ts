import type { UpdateTemplateInput } from '@repo/api/library/services/templates/dto/input.js'
import {
  type TemplateOutput,
  TemplateOutputSchema,
} from '@repo/api/library/services/templates/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import {
  BasicIndex,
  createCollection,
  type MutationFn,
} from '@tanstack/react-db'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'
import { STALE_TIME } from '../const.js'

const mutationFn: MutationFn<TemplateOutput> = async ({ transaction }) => {
  await trpc.templates.update.mutate(
    transaction.mutations.map(({ modified }) => {
      return {
        config: modified.config,
        name: modified.name,
      } satisfies UpdateTemplateInput
    })
  )

  await templateCollection.utils.refetch()
}

export const templateCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.name,
    id: 'templates',
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      const response = await trpc.templates.list.query()
      return response as TemplateOutput[]
    },
    queryKey: ['templates'],
    schema: TemplateOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

templateCollection.createIndex((row) => row.name)
