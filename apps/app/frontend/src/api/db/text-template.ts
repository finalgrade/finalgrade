import type { UpsertTextTemplateInput } from '@repo/api/library/services/text-templates/dto/inputs.js'
import {
  type TextTemplateOutput,
  TextTemplateOutputSchema,
} from '@repo/api/library/services/text-templates/dto/output.js'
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

const mutationFn: MutationFn<TextTemplateOutput> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.textTemplates.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length) {
    await trpc.textTemplates.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          delimiter: modified.delimiter ?? ' ',
          description: modified.description ?? '',
          displayName: modified.displayName,
          gradeLevels: modified.gradeLevels,
          id: modified.id,
          multiSelect: modified.multiSelect ?? false,
          type: modified.type,
          variants: modified.variants.map((variant) => ({
            content: variant.content,
            displayName: variant.displayName,
            id: variant.id,
          })),
        } satisfies UpsertTextTemplateInput
      })
    )
  }

  await textTemplateCollection.utils.refetch()
}

export const textTemplateCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'text-templates',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      const response = await trpc.textTemplates.list.query()
      return response
    },
    queryKey: ['text-templates'],
    schema: TextTemplateOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

textTemplateCollection.createIndex((row) => row.id)
