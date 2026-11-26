import { tw } from '@repo/ui/lib/tw.js'
import type { FC } from 'react'
import React from 'react'

export const Root: FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <div
      className={tw('flex flex-col gap-3', className)}
      data-slot="header-root"
      {...props}
    >
      {children}
    </div>
  )
}

const Title: FC<{
  children: React.ReactNode
  info?: React.ReactNode
}> = ({ children, info, ...props }) => (
  <div
    className="flex items-center gap-2 text-lg"
    data-slot="header-title"
    {...props}
  >
    <h1 className="flex items-center font-semibold">{children}</h1>
    {info !== undefined && (
      <span className="font-medium text-gray-500">{info}</span>
    )}
  </div>
)

const Row: FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => (
  <div
    className={tw('flex items-center justify-between gap-8', className)}
    data-slot="header-row"
    {...props}
  >
    {children}
  </div>
)

const Subline: FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => (
  <div
    className={tw('flex gap-3 text-gray-500', className)}
    data-slot="header-subline"
    {...props}
  >
    {children}
  </div>
)

const Items: FC<{ children?: React.ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={tw('flex items-center gap-2', className)}
      data-slot="header-items"
      {...props}
    >
      {children}
    </div>
  )
}

export const Header = {
  Items,
  Root,
  Row,
  Subline,
  Title,
}
