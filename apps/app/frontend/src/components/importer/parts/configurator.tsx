import type { FC } from 'react'
import { useImporterStore } from '../store/store.jsx'

export type ImporterConfiguratorProps = {
  children?: React.ReactNode
}

export const Configurator: FC<ImporterConfiguratorProps> = ({ children }) => {
  const isVisible = useImporterStore(
    (state) => state.meta.uploadStep === 'done'
  )

  if (!isVisible) {
    return null
  }

  return <div className="flex h-full flex-col">{children}</div>
}
