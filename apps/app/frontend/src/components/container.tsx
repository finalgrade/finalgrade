import { tw } from '@repo/ui/lib/tw.js'
import type { FC } from 'react'

export const Container: FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <div className={tw('container mx-auto p-4', className)}>{children}</div>
  )
}
