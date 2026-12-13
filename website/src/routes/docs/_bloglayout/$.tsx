import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions'
import { useFumadocsLoader } from 'fumadocs-core/source/client'
import { DocsLayout } from 'fumadocs-ui/layouts/docs'
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page'
import { Suspense, use } from 'react'
import { useMDXComponents } from '@/components/mdx.js'
import { docsClient } from '@/lib/doc-collection.js'
import { docSource, docsSlugsToMarkdownPath } from '@/lib/doc-source.js'
import { baseOptions } from '@/lib/layout.shared.js'
import { gitConfig } from '@/lib/shared.js'

export const Route = createFileRoute('/docs/_bloglayout/$')({
  component: Page,
  loader: async ({ params }) => {
    const slugs = params._splat?.split('/') ?? []
    const data = await loader({ data: slugs })
    await docsClient.getPage(data.path)?.preload()
    return data
  },
})

const loader = createServerFn({
  method: 'GET',
})
  .validator((slugs: string[]) => slugs)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: slugs }) => {
    const page = docSource.getPage(slugs)
    if (!page) {
      throw notFound()
    }

    return {
      description: page.data.description,
      markdownUrl: docsSlugsToMarkdownPath(page.slugs).url,
      pageTree: await docSource.serializePageTree(docSource.getPageTree()),
      path: page.path,
      title: page.data.title,
    }
  })

function Page() {
  const { pageTree, path, markdownUrl, title, description } = useFumadocsLoader(
    Route.useLoaderData()
  )

  return (
    <DocsLayout {...baseOptions()} tree={pageTree}>
      <Link to={markdownUrl} hidden />
      <Suspense>
        <Content
          description={description}
          markdownUrl={markdownUrl}
          path={path}
          title={title}
        />
      </Suspense>
    </DocsLayout>
  )
}

const Content = ({
  description,
  markdownUrl,
  path,
  title,
}: {
  description?: string
  markdownUrl: string
  path: string
  title: string
}) => {
  const page = docsClient.getPage(path)
  if (!page) {
    throw new Error(`unknown page: ${path}`)
  }

  const { toc } = use(page.load())
  const MDX = page.body
  const components = useMDXComponents()

  return (
    <DocsPage toc={toc}>
      <DocsTitle>{title}</DocsTitle>
      <DocsDescription>{description}</DocsDescription>
      <div className="-mt-4 flex flex-row items-center gap-2 border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover
          markdownUrl={markdownUrl}
          githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${path}`}
        />
      </div>
      <DocsBody>
        <MDX components={components} />
      </DocsBody>
    </DocsPage>
  )
}
