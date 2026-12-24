import { createContext, type ReactNode, use } from 'react'

interface DocumentViewContextType {
  document?: ReactNode
  setDocumentSize: (size: { width: number; height: number }) => void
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
