import { Checkbox as RadixCheckBox } from 'radix-ui'
import type { FC, MouseEventHandler } from 'react'
import { PiCheckBold, PiMinusBold } from 'react-icons/pi'
import { tw } from '../../../lib/tw.js'
import { INPUT_BORDER_CLASSNAME } from './shared.js'

export interface CheckBoxProps {
  id?: string
  className?: string
  isChecked?: boolean | 'indeterminate'
  onChange?: (isChecked: boolean) => void
  onClick?: MouseEventHandler<HTMLButtonElement>
  disabled?: boolean
}

export const CheckBox: FC<CheckBoxProps> = ({
  isChecked,
  onChange,
  ...props
}) => {
  return (
    <RadixCheckBox.Root
      className={tw(
        'flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors',
        INPUT_BORDER_CLASSNAME,
        'data-[state=checked]:border-brand-500 data-[state=checked]:bg-brand-500',
        'data-[state=indeterminate]:border-brand-500 data-[state=indeterminate]:bg-brand-500',
        'disabled:cursor-default disabled:border-gray-200 disabled:bg-gray-50 disabled:hover:border-gray-200'
      )}
      checked={isChecked}
      onCheckedChange={(checked) => {
        onChange?.(checked === true)
      }}
      {...props}
    >
      <RadixCheckBox.Indicator className={'text-xs text-white'}>
        {isChecked === 'indeterminate' ? <PiMinusBold /> : <PiCheckBold />}
      </RadixCheckBox.Indicator>
    </RadixCheckBox.Root>
  )
}
