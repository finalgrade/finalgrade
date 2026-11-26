import { createLazyFileRoute } from '@tanstack/react-router'
import { DocumentsPageContent } from '@/features/documents/page-content.js'

export const Route = createLazyFileRoute('/_authenticated/documents')({
  component: DocumentsPageContent,
})
