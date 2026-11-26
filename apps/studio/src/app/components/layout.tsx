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
        'flex h-screen min-h-0 flex-col overflow-hidden',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const Header: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <header
      className={tw(
        'flex h-14 items-center justify-between border-b border-gray-200 bg-white px-2',
        className
      )}
      {...props}
    >
      {children}
    </header>
  )
}

const Main: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <main className={tw('relative flex min-h-0 flex-1', className)} {...props}>
      {children}
    </main>
  )
}

const Aside: FC<{
  children?: ReactNode
  className?: string
  style?: React.CSSProperties
}> = ({ children, className, ...props }) => {
  return (
    <aside
      className={tw(
        'absolute inset-y-0 z-10 border-gray-200 bg-white shadow-sm',
        className
      )}
      {...props}
    >
      {children}
    </aside>
  )
}

export const Layout = {
  Root,
  Header,
  Main,
  Aside,
}
