import type { MaybePromise } from '@repo/utils'
import type { FC, HTMLProps, ReactNode } from 'react'
import { useState } from 'react'
import { PiCircleNotch } from 'react-icons/pi'
import { tv, type VariantProps } from 'tailwind-variants'
import { tw } from '../lib/tw.js'

const buttonStyles = tv({
  base: 'flex select-none capitalize items-center gap-2 text-nowrap justify-center rounded-sm font-medium transition-colors cursor-pointer disabled:cursor-default',
  defaultVariants: {
    size: 'default',
    variant: 'gray',
  },
  variants: {
    size: {
      default: 'h-10 px-3 text-sm',
      sm: 'h-8 px-2.5 text-xs',
      xs: 'h-6 px-2 text-xs',
    },
    variant: {
      ghost:
        'bg-transparent border border-gray-300 text-gray-800 hover:bg-gray-100 disabled:text-gray-300',
      gray: 'bg-gray-800 hover:bg-gray-700 text-white disabled:bg-gray-800 disabled:text-gray-600',
      green: 'bg-emerald-600 hover:bg-emerald-300 text-white',
      link: 'bg-transparent hover:text-gray-900 text-gray-500',
      primary:
        'bg-brand-600 hover:bg-brand-500 text-brand-50 disabled:bg-brand-600/80 disabled:text-brand-100/70',
      red: 'bg-red-700 hover:bg-red-600 text-white',
    },
  },
})

type ButtonVariants = VariantProps<typeof buttonStyles>

export interface ButtonProps
  extends Omit<HTMLProps<HTMLButtonElement>, 'size' | 'onClick'>, // avoid conflicting with HTML size attr if ever added
    ButtonVariants {
  children?: ReactNode
  className?: string
  onClick?: (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => MaybePromise<void>
  type?: 'button' | 'submit' | 'reset'
  isPending?: boolean
}

export const Button: FC<ButtonProps> = ({
  children,
  className,
  type = 'button',
  variant,
  size,
  onClick,
  isPending,
  ...props
}) => {
  const [loading, setLoading] = useState(false)

  return (
    <button
      type={type}
      disabled={props.disabled ?? loading ?? isPending}
      className={tw(buttonStyles({ className, size, variant }))}
      onClick={async (e) => {
        if (!onClick || loading || isPending) {
          return
        }
        const r = onClick(e)

        // Detect promise to show spinner during async operation.
        if (r instanceof Promise) {
          try {
            setLoading(true)
            await r
          } finally {
            setLoading(false)
          }
        }
      }}
      {...props}
    >
      {(loading || isPending) && (
        <PiCircleNotch className="animate-spin" size={16} />
      )}
      {children}
    </button>
  )
}
