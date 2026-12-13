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
import { parseComparsions } from './helper/parse.js'

const mutationFn: MutationFn<TemplateOutput> = async ({ transaction }) => {
  await trpc.templates.update.mutate(
    transaction.mutations.map(({ modified }) => {
      return {
        isVisible: modified.isVisible,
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
    getKey: (item) => item.id,
    id: 'templates',
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async ({ meta }) => {
      const where = parseComparsions<TemplateOutput>(
        meta?.loadSubsetOptions?.where
      )

      const schoolYearId = where.schoolYearId?.[0]

      if (!schoolYearId) {
        throw new Error('schoolYearId is required to query template')
      }

      const response = await trpc.templates.list.query(schoolYearId)
      return response as TemplateOutput[]
    },
    queryKey: (ctx) => {
      if (!ctx.where) {
        return ['templates']
      }

      const where = parseComparsions<TemplateOutput>(ctx.where)

      const schoolYearId = where.schoolYearId?.[0]

      if (!schoolYearId) {
        return ['templates']
      }

      return ['templates', schoolYearId]
    },
    schema: TemplateOutputSchema,
    staleTime: STALE_TIME.long,
    syncMode: 'on-demand',
  })
)

templateCollection.createIndex((row) => row.id)
templateCollection.createIndex((row) => row.name)
