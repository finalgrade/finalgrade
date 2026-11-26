import type { FC, HTMLProps, ReactNode } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'
import { tw } from '../lib/tw.js'

const badgeStyles = tv({
  base: tw(
    'cursor-default justify-center rounded-sm border border-transparent font-medium whitespace-nowrap'
  ),
  compoundVariants: [
    { className: tw('bg-gray-50'), colorMode: 'ghost', variant: 'solid' },
    {
      className: tw('border-gray-300 bg-transparent'),
      colorMode: 'ghost',
      variant: 'border',
    },
    { className: tw('bg-gray-100'), colorMode: 'gray', variant: 'solid' },
    {
      className: tw('border-gray-300 bg-white'),
      colorMode: 'gray',
      variant: 'border',
    },
    { className: tw('bg-emerald-100'), colorMode: 'green', variant: 'solid' },
    {
      className: tw('border-emerald-200 bg-emerald-50'),
      colorMode: 'green',
      variant: 'border',
    },
    { className: tw('bg-brand-100'), colorMode: 'brand', variant: 'solid' },
    {
      className: tw('border-brand-200 bg-brand-50'),
      colorMode: 'brand',
      variant: 'border',
    },
    { className: tw('bg-orange-100'), colorMode: 'orange', variant: 'solid' },
    {
      className: tw('border-orange-200 bg-orange-50'),
      colorMode: 'orange',
      variant: 'border',
    },
  ],
  defaultVariants: {
    colorMode: 'brand',
    size: 'default',
    variant: 'solid',
  },
  variants: {
    colorMode: {
      brand: tw('text-brand-500'),
      ghost: tw('text-gray-600'),
      gray: tw('text-gray-700'),
      green: tw('text-emerald-700'),
      orange: tw('text-orange-700'),
    },
    size: {
      default: tw('p-1 text-sm'),
      sm: tw('p-0.5 text-xs'),
    },
    variant: {
      border: tw('bg-transparent'),
      solid: tw('border-transparent'),
    },
  },
})

type BadgeVariants = VariantProps<typeof badgeStyles>

export interface BadgeProps
  extends Omit<HTMLProps<HTMLSpanElement>, 'color' | 'size'>,
    BadgeVariants {
  children?: ReactNode
  className?: string
}

export const Badge: FC<BadgeProps> = ({
  children,
  className,
  colorMode,
  size,
  variant,
  ...props
}) => {
  return (
    <span
      className={tw(badgeStyles({ className, colorMode, size, variant }))}
      {...props}
    >
      {children}
    </span>
  )
}
