import {
  defineCollections,
  defineConfig,
  defineDocs,
} from 'fumadocs-mdx/config'
import { z } from 'zod'

export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
})

export const blog = defineCollections({
  dir: 'content/blog',
  schema: z.object({
    date: z.union([z.date(), z.iso.date()]),
    description: z.string(),
    title: z.string(),
  }),
  type: 'doc',
})

export default defineConfig()
