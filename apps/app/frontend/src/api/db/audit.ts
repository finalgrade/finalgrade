import { AuditOutputSchema } from '@repo/api/library/services/audit/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import { BasicIndex, createCollection } from '@tanstack/react-db'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'
import { STALE_TIME } from '../const.js'

export const auditCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'audits',
    queryClient,
    queryFn: async (ctx) => {
      const limit = ctx.meta?.loadSubsetOptions?.limit
      const offset = ctx.meta?.loadSubsetOptions?.offset

      if (limit === undefined || offset === undefined) {
        throw new Error('Limit and offset must be defined')
      }

      const response = await trpc.audits.list.query({
        limit,
        offset,
      })
      return response
    },
    queryKey: (ctx) => {
      if (!ctx.limit || !ctx.offset) {
        return ['audits']
      }

      return ['audits', ctx.limit, ctx.offset]
    },
    schema: AuditOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

auditCollection.createIndex((row) => row.id)
