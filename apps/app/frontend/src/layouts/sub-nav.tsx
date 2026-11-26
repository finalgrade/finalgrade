import type { ReactNode } from 'react'

export const SubNavigation = ({ children }: { children: ReactNode }) => {
  return <div className="flex h-20 items-center bg-white px-10">{children}</div>
}
