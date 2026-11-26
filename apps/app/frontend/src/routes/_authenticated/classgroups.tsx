import { createFileRoute } from '@tanstack/react-router'
import { parseTableSearchParams } from '@/lib/router-helper.js'

export const Route = createFileRoute('/_authenticated/classgroups')({
  validateSearch: (search: Record<string, unknown>) => {
    return parseTableSearchParams(search)
  },
})
