import { tw } from 'finalgrade/studio'
import type { FC } from 'react'

export const Footer: FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <div className={tw('relative mt-auto text-base', className)}>
      <div className="mt-2 text-justify text-xxs hyphens-auto text-gray-900">
        {children}
      </div>
    </div>
  )
}
