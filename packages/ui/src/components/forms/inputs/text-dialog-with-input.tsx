import type { FC } from 'react'
import { PiNotePencil } from 'react-icons/pi'
import { tw } from '../../../lib/tw.js'
import { INPUT_BORDER_CLASSNAME } from './shared.jsx'
import { TextDialog, type TextDialogProps } from './text-dialog.jsx'

export type TextDialogWithInputProps = Omit<
  TextDialogProps,
  'asChild' | 'children'
> & {
  id?: string
  rows?: number
}

export const TextDialogWithInput: FC<TextDialogWithInputProps> = ({
  id,
  disabled,
  value,
  onChange,
  placeholder,
  title,
  rows = 1,
  ...inputProps
}) => {
  return (
    <div
      className={tw(
        INPUT_BORDER_CLASSNAME,
        disabled && 'hover:border-gray-300',
        'group flex w-0 min-w-full items-start gap-2 p-3'
      )}
    >
      <textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder || ''}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 resize-none overflow-hidden bg-transparent text-sm text-gray-700 outline-0 placeholder:text-gray-400"
        disabled={disabled}
      />
      <TextDialog
        title={title}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        {...inputProps}
        disabled={disabled}
      >
        <button
          type="button"
          aria-label={title}
          className="shrink-0 pt-0.5 text-gray-400 transition-colors not-disabled:cursor-pointer not-disabled:group-hover:text-gray-700"
          disabled={disabled}
        >
          <PiNotePencil className="text-lg" />
        </button>
      </TextDialog>
    </div>
  )
}
