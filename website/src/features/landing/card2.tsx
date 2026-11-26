import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'

const Root: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={tw(
        'w-full space-y-8 rounded-2xl border border-gray-800 bg-white/1 p-4 md:p-8',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const Header: FC<{
  children?: ReactNode
  className?: string
  number: string
}> = ({ children, className, number, ...props }) => {
  return (
    <header className={tw('flex justify-between', className)} {...props}>
      <h3 className="text-brand-600 font-medium uppercase">{children}</h3>
      <div className="text-sm font-medium text-gray-500">{number}</div>
    </header>
  )
}

const Image: FC<{
  children?: ReactNode
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <div className={tw('flex min-h-20 justify-center', className)} {...props}>
      {children}
    </div>
  )
}

const Content: FC<{
  children?: ReactNode
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <main className={tw('', className)} {...props}>
      {children}
    </main>
  )
}

const Slogan: FC<{
  children?: ReactNode
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <p className={tw('mb-4 text-lg font-medium', className)} {...props}>
      {children}
    </p>
  )
}

const Text: FC<{
  children?: ReactNode
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <p className={tw('text-gray-500', className)} {...props}>
      {children}
    </p>
  )
}

export const Card = {
  Content,
  Header,
  Image,
  Root,
  Slogan,
  Text,
}
