import { NumberInput } from '@ark-ui/react/number-input'
import {
  INPUT_BORDER_CLASSNAME,
  INPUT_VALUE_COLOR_CLASSNAME,
} from '@repo/ui/components/forms/inputs/shared.js'
import { tw } from '@repo/ui/lib/tw.js'
import type { FC } from 'react'

const numberOrNull = (
  value: string | number | null | undefined
): number | null => {
  if (value === null || value === undefined) {
    return null
  }
  if (typeof value === 'number') {
    return value
  }

  const val = value.trim()
  if (val === '') {
    return null
  }
  const valueAsNumber = Number(val)
  if (Number.isNaN(valueAsNumber)) {
    return null
  }
  return valueAsNumber
}

export interface AbsenceNumberInputProps {
  id?: string
  value: number | null
  onChange: (value: number | null) => void
  disabled: boolean
}

export const AbsenceNumberInput: FC<AbsenceNumberInputProps> = ({
  value,
  onChange,
  disabled,
  id,
  ...props
}) => {
  return (
    <NumberInput.Root
      id={id}
      className="w-10"
      value={value?.toString() ?? ''}
      onValueChange={(d) => {
        onChange(numberOrNull(d.value))
      }}
      min={0}
      max={365}
      step={1}
      disabled={disabled}
    >
      <NumberInput.Input
        className={tw(
          INPUT_BORDER_CLASSNAME,
          INPUT_VALUE_COLOR_CLASSNAME,
          'w-full p-1 text-center',
          'font-semibold disabled:cursor-default disabled:bg-gray-100 disabled:text-gray-500'
        )}
        {...props}
      />
    </NumberInput.Root>
  )
}
