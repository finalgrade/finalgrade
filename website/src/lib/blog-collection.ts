import { defineCollections } from 'fumadocs-mdx/macro'
import { z } from 'zod'

export const blog = defineCollections({
  dir: 'content/blog',
  schema: z.object({
    date: z.union([z.date(), z.iso.date()]),
    description: z.string(),
    title: z.string(),
  }),
  type: 'doc',
})

export const blogClient = blog.client()
