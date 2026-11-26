import { createFileRoute } from '@tanstack/react-router'
import { docSource, getLLMText } from '@/lib/doc-source.js'

export const Route = createFileRoute('/llms-full.txt')({
  server: {
    handlers: {
      GET: async () => {
        const scan = docSource.getPages().map(getLLMText)
        const scanned = await Promise.all(scan)
        return new Response(scanned.join('\n\n'))
      },
    },
  },
})
