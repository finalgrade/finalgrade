import {
  type TemplateContentOutput,
  TemplateContentOutputSchema,
} from '@repo/api/library/services/templates/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import { BasicIndex, createCollection } from '@tanstack/react-db'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'
import { STALE_TIME } from '../const.js'
import { parseComparsions } from './helper/parse.js'

export const templateContentCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'template-contents',
    queryClient,
    queryFn: async ({ meta }) => {
      const where = parseComparsions<TemplateContentOutput>(
        meta?.loadSubsetOptions?.where
      )

      const schoolYearId = where.schoolYearId?.[0]

      if (!schoolYearId) {
        throw new Error('schoolYearId is required to query template contents')
      }

      const response = await trpc.templates.getTemplateContent.query({
        schoolYearId,
        templateNames: where.name || [],
      })

      return response as TemplateContentOutput[]
    },
    queryKey: (ctx) => {
      if (!ctx.where) {
        return ['templateContents']
      }

      const where = parseComparsions<TemplateContentOutput>(ctx.where)

      const schoolYearId = where.schoolYearId?.[0]

      if (!schoolYearId) {
        return ['templateContents']
      }

      return ['templateContents', schoolYearId, where.name || []]
    },
    schema: TemplateContentOutputSchema,
    staleTime: STALE_TIME.long,
    syncMode: 'on-demand',
  })
)

templateContentCollection.createIndex((row) => row.id)
templateContentCollection.createIndex((row) => row.name)
