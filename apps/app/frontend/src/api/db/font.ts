import { FontOutputSchema } from '@repo/api/library/services/font/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import { BasicIndex, createCollection } from '@tanstack/react-db'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'
import { STALE_TIME } from '../const.js'

export const fontCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'fonts',
    queryClient,
    queryFn: async () => {
      const response = await trpc.fonts.list.query()
      return response
    },
    queryKey: ['fonts'],
    schema: FontOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

fontCollection.createIndex((row) => row.id)
