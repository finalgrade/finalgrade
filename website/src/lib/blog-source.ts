import { blog } from 'collections/server.js'
import { type InferPageType, loader } from 'fumadocs-core/source'
import { toFumadocsSource } from 'fumadocs-mdx/runtime/server'
import { blogRoute } from './shared.js'

export const blogSource = loader({
  source: toFumadocsSource(blog, []),
  baseUrl: blogRoute,
})

type BlogPage = InferPageType<typeof blogSource>

export function getBlogPostDate(post: BlogPage) {
  return new Date(post.data.date)
}

function formatBlogPostDate(post: BlogPage) {
  return getBlogPostDate(post).toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function getLatestBlogPosts(limit?: number) {
  const posts = blogSource
    .getPages()
    .sort((a, b) => getBlogPostDate(b).getTime() - getBlogPostDate(a).getTime())

  return typeof limit === 'number' ? posts.slice(0, limit) : posts
}
