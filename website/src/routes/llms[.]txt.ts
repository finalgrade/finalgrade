import { createFileRoute } from '@tanstack/react-router'
import { llms } from 'fumadocs-core/source'
import { docSource } from '@/lib/doc-source.js'

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      async GET() {
        return new Response(await llms(docSource).index())
      },
    },
  },
})
