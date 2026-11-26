import type { MaybePromise } from '@repo/utils'
import {
  type ButtonHTMLAttributes,
  type FC,
  type ReactNode,
  useState,
} from 'react'
import { tv, type VariantProps } from 'tailwind-variants'
import { tw } from '../lib/tw.js'
import { Tooltip } from './tooltip.js'

export const iconButtonStyles = tv({
  base: 'self-center flex-none flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
  compoundVariants: [
    // solid
    {
      className: tw('bg-gray-800 text-gray-300 hover:bg-gray-700'),
      colorMode: 'gray',
      disabled: false,
      variant: 'solid',
    },
    {
      className: tw('bg-brand-600 text-white hover:bg-brand-500'),
      colorMode: 'brand',
      disabled: false,
      variant: 'solid',
    },
    {
      className: tw('bg-red-600 text-white hover:bg-red-500'),
      colorMode: 'red',
      disabled: false,
      variant: 'solid',
    },
    {
      className: tw('bg-green-600 text-white hover:bg-green-500'),
      colorMode: 'green',
      disabled: false,
      variant: 'solid',
    },
    {
      className: tw('bg-amber-400 text-white hover:bg-amber-300'),
      colorMode: 'yellow',
      disabled: false,
      variant: 'solid',
    },
    // decent
    {
      className: tw('bg-gray-100 text-gray-700 hover:bg-gray-200'),
      colorMode: 'gray',
      disabled: false,
      variant: 'decent',
    },
    {
      className: tw('bg-brand-50 text-brand-700 hover:bg-brand-100'),
      colorMode: 'brand',
      disabled: false,
      variant: 'decent',
    },
    {
      className: tw('bg-red-50 text-red-700 hover:bg-red-100'),
      colorMode: 'red',
      disabled: false,
      variant: 'decent',
    },
    {
      className: tw('bg-green-50 text-green-700 hover:bg-green-100'),
      colorMode: 'green',
      disabled: false,
      variant: 'decent',
    },
    {
      className: tw('bg-amber-50 text-amber-700 hover:bg-amber-100'),
      colorMode: 'yellow',
      disabled: false,
      variant: 'decent',
    },
    // ghost
    {
      className: tw('text-gray-700'),
      colorMode: 'gray',
      disabled: false,
      variant: 'ghost',
    },
    {
      className: tw('text-brand-600'),
      colorMode: 'brand',
      disabled: false,
      variant: 'ghost',
    },
    {
      className: tw('text-red-600'),
      colorMode: 'red',
      disabled: false,
      variant: 'ghost',
    },
    {
      className: tw('text-green-600'),
      colorMode: 'green',
      disabled: false,
      variant: 'ghost',
    },
    {
      className: tw('text-amber-600'),
      colorMode: 'yellow',
      disabled: false,
      variant: 'ghost',
    },
    // hover
    {
      className: tw('text-gray-700 hover:bg-gray-100'),
      colorMode: 'gray',
      disabled: false,
      variant: 'hover',
    },
    {
      className: tw('text-brand-600 hover:bg-brand-50'),
      colorMode: 'brand',
      disabled: false,
      variant: 'hover',
    },
    {
      className: tw('text-red-600 hover:bg-red-50'),
      colorMode: 'red',
      disabled: false,
      variant: 'hover',
    },
    {
      className: tw('text-green-600 hover:bg-green-50'),
      colorMode: 'green',
      disabled: false,
      variant: 'hover',
    },
    {
      className: tw('text-amber-600 hover:bg-amber-50'),
      colorMode: 'yellow',
      disabled: false,
      variant: 'hover',
    },
    // border
    {
      className: tw('border-gray-200 text-gray-900 hover:bg-gray-100'),
      colorMode: 'gray',
      disabled: false,
      variant: 'border',
    },
    {
      className: tw('border-brand-300 text-brand-700 hover:bg-brand-50'),
      colorMode: 'brand',
      disabled: false,
      variant: 'border',
    },
    {
      className: tw('border-red-300 text-red-700 hover:bg-red-50'),
      colorMode: 'red',
      disabled: false,
      variant: 'border',
    },
    {
      className: tw('border-green-300 text-green-700 hover:bg-green-50'),
      colorMode: 'green',
      disabled: false,
      variant: 'border',
    },
    {
      className: tw('border-amber-300 text-amber-500 hover:bg-amber-50'),
      colorMode: 'yellow',
      disabled: false,
      variant: 'border',
    },
    // disabled overrides
    {
      className: tw('bg-gray-200 text-gray-400'),
      disabled: true,
      variant: 'solid',
    },
    {
      className: tw('bg-gray-100 text-gray-400'),
      disabled: true,
      variant: 'decent',
    },
    { className: tw('text-gray-400'), disabled: true, variant: 'ghost' },
    { className: tw('text-gray-400'), disabled: true, variant: 'hover' },
    {
      className: tw('border-gray-200 text-gray-400'),
      disabled: true,
      variant: 'border',
    },
  ],
  defaultVariants: {
    colorMode: 'gray',
    disabled: false,
    size: 'default',
    variant: 'hover',
  },
  variants: {
    colorMode: {
      brand: '',
      gray: '',
      green: '',
      red: '',
      yellow: '',
    },
    disabled: {
      false: 'cursor-pointer',
      true: 'cursor-default',
    },
    size: {
      default: 'rounded-md size-8 text-xl',
      sm: 'rounded size-7 text-lg',
      xs: 'rounded size-6 text-sm',
    },
    variant: {
      border: 'border',
      decent: '',
      ghost: '',
      hover: '',
      solid: '',
    },
  },
})

export const IconButton: FC<
  {
    children: ReactNode
    label: string
    labelContent?: ReactNode
    className?: string
    disableTooltip?: boolean
    onClick?: (
      e: React.MouseEvent<HTMLButtonElement, MouseEvent>
    ) => MaybePromise<void>
  } & VariantProps<typeof iconButtonStyles> &
    ButtonHTMLAttributes<HTMLButtonElement>
> = ({
  children,
  className,
  label,
  labelContent,
  disableTooltip,
  disabled,
  variant,
  colorMode,
  size,
  onClick,
  ...props
}) => {
  const [loading, setLoading] = useState(false)

  const btn = (
    <button
      aria-label={label}
      type="button"
      className={tw(
        iconButtonStyles({
          className,
          colorMode,
          disabled,
          size,
          variant,
        })
      )}
      disabled={disabled}
      onClick={async (e) => {
        if (!onClick || loading) {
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
      {children}
    </button>
  )

  if (disableTooltip) {
    return btn
  }

  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{btn}</Tooltip.Trigger>
      <Tooltip.Content>{labelContent || label}</Tooltip.Content>
    </Tooltip.Root>
  )
}
