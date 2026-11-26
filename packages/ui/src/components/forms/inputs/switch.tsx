import { Switch as SwitchRoot } from 'radix-ui'
import type { FC } from 'react'
import { tv } from 'tailwind-variants'
import { tw } from '../../../lib/tw.js'

const switchRootStyles = tv({
  base: 'relative block shrink-0 cursor-pointer rounded-full border border-black/5 ring-brand-200 outline-0 focus-visible:ring-2',
  compoundVariants: [
    {
      className: 'data-[state=checked]:bg-gray-800',
      colorMode: 'gray',
      disabled: false,
    },
    {
      className: 'data-[state=checked]:bg-brand-100',
      colorMode: 'brand',
      disabled: false,
    },
    {
      className: 'data-[state=checked]:bg-red-100',
      colorMode: 'red',
      disabled: false,
    },
    {
      className: 'data-[state=checked]:bg-green-100',
      colorMode: 'green',
      disabled: false,
    },
    {
      className: 'data-[state=checked]:bg-amber-100',
      colorMode: 'yellow',
      disabled: false,
    },
  ],
  defaultVariants: {
    colorMode: 'brand',
    disabled: false,
    size: 'default',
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
      false: 'bg-gray-200',
      true: 'cursor-not-allowed bg-gray-100',
    },
    size: {
      default: 'h-6 w-9',
      sm: 'h-4 w-6',
    },
  },
})

const switchThumbStyles = tv({
  base: 'block rounded-full transition-all ',
  compoundVariants: [
    {
      className: 'data-[state=checked]:bg-gray-50',
      colorMode: 'gray',
      disabled: false,
    },
    {
      className: 'data-[state=checked]:bg-brand-700',
      colorMode: 'brand',
      disabled: false,
    },
    {
      className: 'data-[state=checked]:bg-red-700',
      colorMode: 'red',
      disabled: false,
    },
    {
      className: 'data-[state=checked]:bg-green-700',
      colorMode: 'green',
      disabled: false,
    },
    {
      className: 'data-[state=checked]:bg-amber-600',
      colorMode: 'yellow',
      disabled: false,
    },
  ],
  defaultVariants: {
    colorMode: 'brand',
    disabled: false,
    size: 'default',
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
      false: 'bg-gray-800',
      true: 'bg-gray-400',
    },
    size: {
      default: 'size-4 translate-x-1 data-[state=checked]:translate-x-4',
      sm: 'size-3 translate-x-0.5 data-[state=checked]:translate-x-2',
    },
  },
})

export interface SwitchProps {
  id?: string
  value: boolean
  onChange: (val: boolean) => void
  className?: string
  disabled?: boolean
  size?: 'default' | 'sm'
  colorMode?: 'gray' | 'brand' | 'red' | 'green' | 'yellow'
}

export const Switch: FC<SwitchProps> = ({
  className,
  id,
  disabled,
  size,
  colorMode,
  ...props
}) => {
  return (
    <SwitchRoot.Root
      id={id}
      className={tw(switchRootStyles({ colorMode, disabled, size }), className)}
      onCheckedChange={props.onChange}
      checked={props.value}
      disabled={disabled}
    >
      <SwitchRoot.Thumb
        className={switchThumbStyles({ colorMode, disabled, size })}
      />
    </SwitchRoot.Root>
  )
}
