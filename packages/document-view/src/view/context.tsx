import { createContext, use } from 'react'
import type { DocumentViewProps } from './types.js'

interface DocumentViewContextType {
  props: DocumentViewProps
}

export const DocumentViewContext =
  createContext<DocumentViewContextType | null>(null)

export const useDocumentViewContext = () => {
  const context = use(DocumentViewContext)
  if (!context) {
    throw new Error(
      'DocumentView compound components must be used within a DocumentView component'
    )
  }
  return context
}
