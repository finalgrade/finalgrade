import type { FC, ReactNode } from 'react'
import { PiInfo, PiWarning, PiXCircle } from 'react-icons/pi'
import { tw } from '../lib/tw.js'

interface AlertProps {
  title: string
  description: string
  children?: ReactNode
  variant?: 'info' | 'warning' | 'error'
}

export const Alert: FC<AlertProps> = ({
  children,
  title,
  description,
  variant = 'info',
}) => {
  const icon =
    variant === 'info' ? (
      <PiInfo />
    ) : variant === 'warning' ? (
      <PiWarning />
    ) : (
      <PiXCircle />
    )

  return (
    <div
      className={tw(
        'flex gap-2 rounded-md border p-4',
        variant === 'info' && 'bg-brand-50 text-brand-700 border-brand-100',
        variant === 'warning' && 'bg-amber-50 text-amber-700 border-amber-100',
        variant === 'error' && 'bg-red-50 text-red-700 border-red-100'
      )}
      role="alert"
    >
      <div className="text-lg">{icon}</div>
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium">{title}</h3>
        <p className="text-sm">{description}</p>
        {children && <p className="mt-2 text-sm">{children}</p>}
      </div>
    </div>
  )
}
