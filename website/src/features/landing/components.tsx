import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'

export const Container: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <header
      className={tw('mx-auto w-full max-w-6xl px-4', className)}
      {...props}
    >
      {children}
    </header>
  )
}

export const Header: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <header className={tw('', className)} {...props}>
      {children}
    </header>
  )
}

export const H2: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <h2
      className={tw('text-brand-600 mb-2 font-medium uppercase', className)}
      {...props}
    >
      {children}
    </h2>
  )
}

export const Slogan: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <h2
      className={tw('mb-6 text-center text-4xl font-semibold', className)}
      {...props}
    >
      {children}
    </h2>
  )
}

export const Paragraph: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <h2 className={tw('text-lg text-gray-600', className)} {...props}>
      {children}
    </h2>
  )
}
