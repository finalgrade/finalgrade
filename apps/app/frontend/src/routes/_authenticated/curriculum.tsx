import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/curriculum')({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      searchTerm: (search.searchTerm || undefined) as string | undefined,
    }
  },
})
