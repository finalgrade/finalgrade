import { createFileRoute, Link } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions'
import { getLatestBlogPosts } from '@/lib/blog-source.js'

const loader = createServerFn({
  method: 'GET',
}).middleware([staticFunctionMiddleware]).handler(async () => {
  const pages = await getLatestBlogPosts()

  return pages.map((page) => {
    return {
      id: page.path,
      title: page.data.title,
      slug: page.slugs.join('/'),
    }
  })
})

function Page() {
  const pages = Route.useLoaderData()

  return (
    <ul>
      {pages.map((page) => {
        return (
          <li key={page.id}>
            {page.title}

            <Link
              to="/blog/$"
              params={{
                _splat: page.slug,
              }}
            >
              zum Eintrag
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export const Route = createFileRoute('/blog/')({
  component: Page,
  loader: () => loader(),
})
