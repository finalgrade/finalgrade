import { createFileRoute, notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions'
import { useFumadocsLoader } from 'fumadocs-core/source/client'
import { DocsBody } from 'fumadocs-ui/layouts/docs/page'
import { Suspense, use } from 'react'
import { blogClient } from '@/lib/blog-collection.js'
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
      description: page.data.description,
      path: page.path,
      title: page.data.title,
    }
  })

function Page() {
  const { description, path, title } = useFumadocsLoader(Route.useLoaderData())

  return (
    <div>
      <Suspense>
        <Content description={description} path={path} title={title} />
      </Suspense>
    </div>
  )
}

const Content = ({
  description,
  path,
  title,
}: {
  description: string
  path: string
  title: string
}) => {
  const page = blogClient.get(path)
  if (!page) {
    throw new Error(`unknown page: ${path}`)
  }

  const MDX = page.body
  use(page.load())

  return (
    <article>
      <h1>{title}</h1>
      <p className="text-gray-500">{description}</p>
      <DocsBody>
        <MDX components={{}} />
      </DocsBody>
    </article>
  )
}

export const Route = createFileRoute('/blog/$')({
  component: Page,
  loader: async ({ params }) => {
    const slugs = params._splat?.split('/') ?? []
    const data = await loader({ data: slugs })
    await blogClient.get(data.path)?.preload()
    return data
  },
})
