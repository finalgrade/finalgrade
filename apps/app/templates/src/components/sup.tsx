import type { FC, ReactNode } from 'react'

export const Sup: FC<{
  children: ReactNode
}> = ({ children }) => {
  return <sup className="font-light">{children}</sup>
}
