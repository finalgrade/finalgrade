import { NumberInput as ArkNumberInput } from '@ark-ui/react/number-input'
import { type FC, useEffect, useState } from 'react'
import { tw } from '../../../lib/tw.js'
import {
  INPUT_BORDER_CLASSNAME,
  INPUT_VALUE_COLOR_CLASSNAME,
} from './shared.js'

export interface NumberInputRootProps {
  id?: string
  className?: string
  min?: number
  max?: number
  step?: number
  value?: string
  placeholder?: string
  onChange?: (data: { value: string; valueAsNumber: number }) => void
  onBlur?: () => void
  children?: React.ReactNode
  disabled?: boolean
}

export const NumberInputRoot: FC<NumberInputRootProps> = ({
  onChange,
  value: initialValue,
  ...props
}) => {
  const [value, setValue] = useState(initialValue || '')

  useEffect(() => {
    if (initialValue === value) {
      return
    }
    // eslint-disable-next-line @eslint-react/set-state-in-effect
    setValue(initialValue || '')
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [initialValue])

  return (
    <ArkNumberInput.Root
      onValueCommit={(val) => {
        onChange?.(val)
      }}
      onValueChange={(val) => {
        setValue(val.value)
      }}
      value={value}
      {...props}
    />
  )
}

export type NumberInputLabelProps = ArkNumberInput.LabelProps
export type NumberInputInputProps = ArkNumberInput.InputProps

export const NumberInputInput: FC<NumberInputInputProps> = ({
  className,
  onChange,
  ...props
}) => {
  return (
    <ArkNumberInput.Input
      className={tw(
        INPUT_BORDER_CLASSNAME,
        INPUT_VALUE_COLOR_CLASSNAME,
        'w-full px-3 py-2 outline-0 transition-all placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}

export const NumberInput = {
  Input: NumberInputInput,
  Label: ArkNumberInput.Label,
  Root: NumberInputRoot,
}
