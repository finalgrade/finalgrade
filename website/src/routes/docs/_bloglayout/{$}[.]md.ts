import { createFileRoute, notFound } from '@tanstack/react-router'
import { docSource, getLLMText, markdownPathToSlugs } from '@/lib/doc-source.js'

export const Route = createFileRoute('/docs/_bloglayout/{$}.md')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const slugs = markdownPathToSlugs(params._splat?.split('/') ?? [])
        const page = docSource.getPage(slugs)
        if (!page) {
          throw notFound()
        }

        return new Response(await getLLMText(page), {
          headers: {
            'Content-Type': 'text/markdown',
          },
        })
      },
    },
  },
})
