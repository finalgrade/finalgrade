import type { FC } from 'react'

export const Content: FC<{
  children?: React.ReactNode
}> = ({ children }) => {
  return (
    <div className="flex flex-1 flex-col overflow-hidden p-6">{children}</div>
  )
}
