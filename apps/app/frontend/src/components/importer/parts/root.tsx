import type { FC } from 'react'
import { ImporterStoreProvider } from '../store/store.js'

export type ImporterRootProps = {
  name: string
  children?: React.ReactNode
}

export const Root: FC<ImporterRootProps> = ({ children, name }) => {
  return (
    <ImporterStoreProvider name={name}>
      <div className="h-full">{children}</div>
    </ImporterStoreProvider>
  )
}
