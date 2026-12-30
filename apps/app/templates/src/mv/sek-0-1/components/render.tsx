import type { FC, ReactNode } from 'react'

export interface RenderProps {
  if: any
  fallback?: ReactNode
  children: ReactNode
}

export const Render: FC<RenderProps> = ({
  children,
  if: condition,
  fallback,
}) => {
  if (!condition) {
    return fallback || null
  }

  return <>{children}</>
}
