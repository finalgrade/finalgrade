import { createFileRoute } from '@tanstack/react-router'
import { createFromSource } from 'fumadocs-core/search/server'
import { docSource } from '@/lib/doc-source.js'

const server = createFromSource(docSource, {
  // https://docs.orama.com/docs/orama-js/supported-languages
  language: 'german',
})

export const Route = createFileRoute('/api/search')({
  server: {
    handlers: {
      GET: () => server.staticGET(),
    },
  },
})
