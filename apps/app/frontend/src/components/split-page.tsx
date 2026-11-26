import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'

const Root: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return <div className={tw('md:flex', className)}>{children}</div>
}

const Content: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return <div className="py-16 md:w-1/2">{children}</div>
}

const Image: FC<{
  src: string
  alt: string
  className?: string
}> = ({ src, alt, className }) => {
  return (
    <div className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-1/2 overflow-hidden md:block">
      <img
        src={src}
        alt={alt}
        className={tw('size-full object-cover', className)}
      />
    </div>
  )
}

export const SplitPage = {
  Content,
  Image,
  Root,
}
