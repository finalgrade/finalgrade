import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'

const Root: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="relative flex min-h-0 flex-1">{children}</div>
)

const View: FC<{ children: ReactNode }> = ({ children }) => <>{children}</>

const Overlay: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="pointer-events-none absolute inset-0 z-10 flex items-start">
    {children}
  </div>
)

const LeftAside: FC<{
  isUiCollapsed: boolean
  children: ReactNode
  style?: React.CSSProperties
}> = ({ isUiCollapsed, children, style }) => (
  <div
    className="pointer-events-auto h-full shrink-0 border-r border-gray-300 bg-white"
    style={{
      display: isUiCollapsed ? 'none' : 'block',
      ...style,
    }}
  >
    {children}
  </div>
)

const RightAside: FC<{
  isUiCollapsed: boolean
  children: ReactNode
  style?: React.CSSProperties
}> = ({ isUiCollapsed, children, style }) => (
  <div
    className={tw(
      'pointer-events-auto h-full shrink-0 border-l border-gray-300 bg-white'
    )}
    style={{
      display: isUiCollapsed ? 'none' : 'block',
      ...style,
    }}
  >
    {children}
  </div>
)

const Center: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="z-20 flex size-full items-start p-4">{children}</div>
)

const Toolbar: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="pointer-events-auto flex-none">{children}</div>
)

export const DocumentViewTemplate = {
  Center,
  LeftAside,
  Overlay,
  RightAside,
  Root,
  Toolbar,
  View,
}
