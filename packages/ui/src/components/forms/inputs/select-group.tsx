import { Select as RadixSelect } from 'radix-ui'
import {
  Children,
  cloneElement,
  type FC,
  isValidElement,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { PiCaretDown, PiCheck, PiX } from 'react-icons/pi'
import { tw } from '../../../lib/tw.js'
import {
  INPUT_BORDER_CLASSNAME,
  INPUT_BORDER_ERROR_CLASSNAME,
} from './shared.js'

export interface SelectGroupRootProps {
  id?: string
  children: ReactNode
  className?: string
  disabled?: boolean
  label?: string
  description?: string
  error?: ReactNode
}

const SelectGroupRoot: FC<SelectGroupRootProps> = ({
  id,
  children,
  className,
  disabled,
  error,
}) => {
  const count = useMemo(() => Children.count(children), [children])

  return (
    <div
      className={tw(
        'group/select flex w-full rounded-md bg-white',
        INPUT_BORDER_CLASSNAME,
        'transition-colors focus-within:ring-2 focus-within:ring-brand-500/30',
        disabled && 'opacity-50 cursor-not-allowed bg-gray-50',
        error && INPUT_BORDER_ERROR_CLASSNAME,
        className
      )}
      aria-invalid={!!error || undefined}
      aria-disabled={disabled || undefined}
    >
      {Children.map(children, (child, index) => {
        if (!isValidElement(child)) {
          return child
        }
        return cloneElement(child as any, {
          __count: count,
          __index: index,
          disabled: disabled || (child.props as any).disabled,
          groupError: !!error,
          groupTriggerId: index === 0 ? id : undefined,
        })
      })}
    </div>
  )
}

export interface SelectGroupBoxProps {
  items: Record<string, string>
  value?: string
  onChange?: (value: string | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  name?: string
  clearable?: boolean
  __index?: number
  __count?: number
  groupError?: boolean
  groupTriggerId?: string
}

const SelectGroupBox: FC<SelectGroupBoxProps> = ({
  items,
  value,
  onChange,
  placeholder,
  disabled,
  className,
  name,
  clearable,
  __index = 0,
  __count = 1,
  groupError,
  groupTriggerId,
}) => {
  const [search, setSearch] = useState('')
  const [internalValue, setInternalValue] = useState<string | undefined>(value)
  useEffect(() => {
    setInternalValue(value)
  }, [value])
  const keys = useMemo(() => Object.keys(items), [items])
  const searchable = keys.length >= 5
  const filtered = useMemo(
    () =>
      !searchable || !search
        ? keys
        : keys.filter((k) =>
            items[k].toLowerCase().includes(search.toLowerCase())
          ),
    [keys, search, searchable, items]
  )
  const segmentBorder = __index > 0 ? 'border-l border-gray-200' : ''
  const selectedLabel = internalValue ? items[internalValue] : ''
  return (
    <div className={tw('relative flex-1', className)}>
      <RadixSelect.Root
        name={name}
        value={internalValue}
        disabled={disabled}
        onValueChange={(v) => {
          setInternalValue(v)
          onChange?.(v)
        }}
        onOpenChange={(open) => {
          if (!open) {
            setSearch('')
          }
        }}
      >
        <div className={tw('flex w-full items-stretch', segmentBorder)}>
          <RadixSelect.Trigger
            id={groupTriggerId}
            aria-label={placeholder}
            className={tw(
              'flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-sm outline-none focus-visible:z-10 focus-visible:bg-gray-50',
              disabled && 'cursor-not-allowed text-gray-500',
              groupError && 'text-red-600'
            )}
          >
            <RadixSelect.Value placeholder={placeholder}>
              {selectedLabel || ''}
            </RadixSelect.Value>
            <RadixSelect.Icon className="text-gray-500">
              <PiCaretDown />
            </RadixSelect.Icon>
          </RadixSelect.Trigger>
          {clearable && internalValue && !disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setInternalValue(undefined)
                onChange?.(undefined)
              }}
              onPointerDown={(e) => {
                e.preventDefault()
                e.stopPropagation()
              }}
              className="flex cursor-pointer items-center p-2 text-gray-400 hover:text-gray-600 focus:outline-none"
              aria-label="Auswahl löschen"
            >
              <PiX />
            </button>
          )}
        </div>
        <RadixSelect.Portal>
          <RadixSelect.Content
            position="popper"
            side="bottom"
            align="start"
            sideOffset={4}
            className="z-50 mt-1 max-h-60 w-(--radix-select-trigger-width) overflow-auto rounded-md border border-gray-200 bg-white p-1 shadow-lg focus:outline-none"
          >
            {searchable && (
              <div className="p-1">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Suchen..."
                  className="w-full rounded-sm border border-gray-200 px-2 py-1 text-xs outline-none focus:border-gray-300"
                />
              </div>
            )}
            <RadixSelect.Viewport className="p-1">
              {filtered.length === 0 && (
                <div className="p-2 text-xs text-gray-500">Keine Treffer</div>
              )}
              {filtered.map((key) => (
                <RadixSelect.Item
                  key={key}
                  value={key}
                  className={tw(
                    'relative flex cursor-pointer items-center gap-2 rounded-sm p-2 pl-8 text-sm text-gray-700 outline-none select-none',
                    'data-disabled:pointer-events-none data-disabled:opacity-50',
                    'data-highlighted:bg-brand-100 data-highlighted:text-gray-900'
                  )}
                >
                  <RadixSelect.ItemIndicator className="absolute left-2 text-brand-500">
                    <PiCheck />
                  </RadixSelect.ItemIndicator>
                  <RadixSelect.ItemText>{items[key]}</RadixSelect.ItemText>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
    </div>
  )
}

export const SelectGroup = {
  Box: SelectGroupBox,
  Root: SelectGroupRoot,
}
