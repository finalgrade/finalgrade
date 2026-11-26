import {
  createContext,
  type FC,
  type ReactNode,
  type RefObject,
  use,
} from 'react'

const PortalContainerContext =
  createContext<RefObject<HTMLDivElement | null> | null>(null)

export function usePortalContainer() {
  return use(PortalContainerContext)
}

interface PortalContainerProps {
  value: RefObject<HTMLDivElement | null>
  children: ReactNode
}

export const PortalContainerProvider: FC<PortalContainerProps> = ({
  children,
  value,
}) => {
  return (
    <PortalContainerContext value={value}>{children}</PortalContainerContext>
  )
}
