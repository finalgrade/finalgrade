import { createLazyFileRoute } from '@tanstack/react-router'
import { AuditContent } from '@/features/audits/content.js'

export const Route = createLazyFileRoute('/_authenticated/audits')({
  component: AuditContent,
})
