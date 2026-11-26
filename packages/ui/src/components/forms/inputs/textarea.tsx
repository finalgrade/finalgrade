import type { FC, ReactNode } from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import { tw } from '../../../lib/tw.js'
import {
  INPUT_BORDER_CLASSNAME,
  INPUT_BORDER_ERROR_CLASSNAME,
  INPUT_VALUE_COLOR_CLASSNAME,
} from './shared.js'

export interface TextAreaProps {
  id?: string
  description?: string
  placeholder?: string
  error?: ReactNode
  className?: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  minRows?: number
  maxRows?: number
}

export const TextArea: FC<TextAreaProps> = ({
  id,
  value,
  description,
  error,
  className,
  minRows: rows = 3,
  onChange,
  placeholder,
  ...props
}) => {
  return (
    <TextareaAutosize
      id={id}
      minRows={rows}
      value={value}
      placeholder={placeholder}
      className={tw(
        INPUT_BORDER_CLASSNAME,
        INPUT_VALUE_COLOR_CLASSNAME,
        'block w-full resize-none overflow-hidden px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50',
        error && INPUT_BORDER_ERROR_CLASSNAME,
        error && 'text-red-300',
        className
      )}
      onChange={(e) => onChange(e.target.value)}
      {...props}
    />
  )
}
