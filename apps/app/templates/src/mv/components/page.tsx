import type { FC } from 'react'

export const Page: FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <div className="flex h-full flex-col border border-gray-300 p-10 text-base">
      {children}
    </div>
  )
}
