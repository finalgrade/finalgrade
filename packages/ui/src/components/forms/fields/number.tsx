import type { FC, ReactNode } from 'react'
import { tw } from '../../../lib/tw.js'
import { Field } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import { NumberInput, type NumberInputRootProps } from '../inputs/number.js'
import {
  INPUT_BORDER_CLASSNAME,
  INPUT_BORDER_ERROR_CLASSNAME,
  INPUT_VALUE_COLOR_CLASSNAME,
} from '../inputs/shared.js'

export type NumberInputFieldRootProps = NumberInputRootProps &
  FieldCommonProps & {
    suffix?: ReactNode
  }

export const NumberInputField: FC<NumberInputFieldRootProps> = ({
  id,
  className,
  label,
  suffix,
  description,
  error,
  orientation,
  onBlur,
  ...inputProps
}) => {
  return (
    <Field.Root className={className} orientation={orientation}>
      <NumberInput.Root id={id} {...inputProps} className="w-full">
        <Field.Content>
          <NumberInput.Label asChild>
            <Field.Label>{label}</Field.Label>
          </NumberInput.Label>
          {description && <Field.Description>{description}</Field.Description>}
          {error && <Field.Error>{error}</Field.Error>}
        </Field.Content>
        <Field.Input>
          <div className="flex w-full items-center gap-1">
            <NumberInput.Input
              aria-invalid={!!error || undefined}
              onBlur={onBlur}
              className={tw(
                INPUT_BORDER_CLASSNAME,
                INPUT_VALUE_COLOR_CLASSNAME,
                'w-full px-3 py-2 transition-all',
                'outline-0 disabled:cursor-not-allowed disabled:opacity-50',
                error && INPUT_BORDER_ERROR_CLASSNAME,
                className
              )}
            />
            {suffix && <div className="text-gray-500">{suffix}</div>}
          </div>
        </Field.Input>
      </NumberInput.Root>
    </Field.Root>
  )
}
