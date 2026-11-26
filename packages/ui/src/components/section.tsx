import type { FC, ReactNode } from 'react'
import { tw } from '../lib/tw.js'

const Root: FC<{
  children: ReactNode
  className?: string
}> = ({ className, ...props }) => {
  return (
    <section
      className={tw(
        '@container mb-4 border-b border-gray-200 last:mb-0 last:border-transparent',
        className
      )}
      data-slot="section"
      {...props}
    />
  )
}

const Header: FC<{
  title: ReactNode
  children?: ReactNode
  className?: string
}> = ({ children, title, className, ...props }) => {
  return (
    <header
      className={tw('flex items-center justify-between p-4 @md:p-6', className)}
      data-slot="section-header"
      {...props}
    >
      <h3 className="text-sm font-medium">{title}</h3>
      <div>{children}</div>
    </header>
  )
}

const Body: FC<{
  children?: ReactNode
  className?: string
}> = ({ className, ...props }) => {
  return (
    <main
      className={tw('space-y-4 p-4 @md:pb-6', className)}
      data-slot="section-body"
      {...props}
    />
  )
}

export const Section = {
  Body,
  Header,
  Root,
}
