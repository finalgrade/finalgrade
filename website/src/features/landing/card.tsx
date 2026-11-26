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
        'w-full space-y-4 rounded-2xl border border-gray-300 p-4 transition-colors md:p-8 dark:border-gray-800 dark:bg-white/1',
        'from-brand-50 dark:from-brand-900/30 bg-linear-to-br from-0% to-30%',
        className
      )}
      {...props}
    >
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

const Title: FC<{
  children?: ReactNode
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <h3 className={tw('mb-2 text-lg font-medium', className)} {...props}>
      {children}
    </h3>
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

const Icon: FC<{
  children?: ReactNode
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <div
      className={tw(
        'bg-brand-200 dark:bg-brand-700/40 dark:text-brand-500 text-brand-700 flex size-10 items-center justify-center rounded-xl text-xl',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export const Card = {
  Content,
  Icon,
  Root,
  Text,
  Title,
}
