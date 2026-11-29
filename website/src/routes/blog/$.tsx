import { createFileRoute, notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions'
import browserCollections from 'collections/browser.js'
import { useFumadocsLoader } from 'fumadocs-core/source/client'
import { DocsBody } from 'fumadocs-ui/layouts/docs/page'
import { Suspense } from 'react'
import { blogSource } from '@/lib/blog-source.js'

const loader = createServerFn({
  method: 'GET',
})
  .validator((slugs: string[]) => slugs)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: slugs }) => {
    const page = blogSource.getPage(slugs)
    if (!page) {
      throw notFound()
    }

    return {
      path: page.path,
    }
  })

const clientLoader = browserCollections.blog.createClientLoader({
  component({ frontmatter, default: MDX }) {
    return (
      <article>
        <h1>{frontmatter.title}</h1>
        <p className="text-gray-500">{frontmatter.description}</p>
        <DocsBody>
          <MDX components={{}} />
        </DocsBody>
      </article>
    )
  },
})

function Page() {
  const { path } = useFumadocsLoader(Route.useLoaderData())

  return (
    <div>
      <Suspense>{clientLoader.useContent(path)}</Suspense>
    </div>
  )
}

export const Route = createFileRoute('/blog/$')({
  component: Page,
  loader: async ({ params }) => {
    const slugs = params._splat?.split('/') ?? []
    const data = await loader({ data: slugs })
    await clientLoader.preload(data.path)
    return data
  },
})
