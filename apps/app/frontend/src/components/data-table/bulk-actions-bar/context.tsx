import { createContext, use } from 'react'
import type { BulkActionRootProps } from './components/root.js'

export const BulkActionBarContext =
  createContext<BulkActionRootProps<any> | null>(null)

export const useBulkActionBarContext = (): BulkActionRootProps<any> => {
  const context = use(BulkActionBarContext)
  if (!context) {
    throw new Error(
      'useBulkActionBarContext must be used within a BulkActionBarProvider'
    )
  }
  return context
}
