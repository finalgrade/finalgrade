import type { UserOutput } from '@repo/api/library/services/user/outputs/user.js'
import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'

export const AuditIcon: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={tw(
        'mt-0 -ml-3.5 flex size-7 flex-none items-center justify-center rounded-full bg-gray-200',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export const B: FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="font-semibold text-gray-900">{children}</span>
)

export const User: FC<{ user: UserOutput | null }> = ({ user }) => {
  if (!user) {
    return <B>Ein gelöschter Nutzer</B>
  }

  return <B>{user.name}</B>
}
