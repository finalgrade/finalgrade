import { tw } from '@repo/ui/lib/tw.js'
import type { FC } from 'react'

export const GradeInput: FC<{
  className?: string
  value: string
  onChange?: (value: string) => void
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void
  id?: string
  disabled?: boolean
}> = ({ id, value, onChange, className, ...props }) => {
  return (
    <input
      id={id}
      className={tw(
        'h-8 w-10 rounded-md border border-gray-300 text-center text-sm font-semibold text-gray-900 transition-colors outline-none hover:border-gray-400 focus:border-brand-400'
      )}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder=""
      // credits: https://stackoverflow.com/questions/15738259/disabling-chrome-autofill
      autoComplete="one-time-code"
      autoCorrect="off"
      {...props}
    />
  )
}
