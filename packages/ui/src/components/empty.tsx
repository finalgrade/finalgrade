import type { FC, ReactNode } from 'react'
import { tw } from '../lib/tw.js'

const Root: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <div className={tw('flex size-full justify-center p-8', className)}>
      <div className="max-w-sm space-y-6">{children}</div>
    </div>
  )
}

const Header: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <header className={tw('flex flex-col items-center gap-4', className)}>
      {children}
    </header>
  )
}

const Icon: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <div className={tw('rounded-lg bg-gray-100 p-4 text-lg', className)}>
      {children}
    </div>
  )
}

const Title: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return <h2 className={tw('text-lg font-medium', className)}>{children}</h2>
}

const Description: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <p className={tw('text-center text-lg text-gray-600', className)}>
      {children}
    </p>
  )
}

const Content: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <div className={tw('flex items-center justify-center gap-2', className)}>
      {children}
    </div>
  )
}

export const Empty = {
  Content,
  Description,
  Header,
  Icon,
  Root,
  Title,
}
