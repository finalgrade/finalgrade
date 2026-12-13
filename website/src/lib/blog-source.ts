import { type InferPageType, loader } from 'fumadocs-core/source'
import { blog } from './blog-collection.js'
import { blogRoute } from './shared.js'

export const blogSource = loader({
  baseUrl: blogRoute,
  source: blog.toFumadocsSource(),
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
