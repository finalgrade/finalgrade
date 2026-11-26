import type { HTMLProps } from '@ark-ui/react/factory'
import type { FC } from 'react'
import { tw } from '../../../lib/tw.js'
import {
  INPUT_BORDER_CLASSNAME,
  INPUT_BORDER_ERROR_CLASSNAME,
  INPUT_VALUE_COLOR_CLASSNAME,
} from './shared.js'

export interface TextInputProps
  extends Omit<HTMLProps<'input'>, 'onChange' | 'value'> {
  hasError?: boolean
  value: string
  onChange?: (value: string) => void
}

export const TextInput: FC<TextInputProps> = ({
  className,
  value,
  onChange,
  hasError,
  ...props
}) => {
  return (
    <input
      className={tw(
        INPUT_BORDER_CLASSNAME,
        INPUT_VALUE_COLOR_CLASSNAME,
        'w-full px-3 py-2 transition-all disabled:cursor-not-allowed disabled:opacity-50',
        'autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,0)]', // override autofill background color in Chrome
        'autofill:text-brand-500 autofill:shadow-brand-50',
        hasError && INPUT_BORDER_ERROR_CLASSNAME,
        className
      )}
      onChange={(e) => onChange?.(e.target.value)}
      value={value}
      {...props}
    />
  )
}
