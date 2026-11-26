/** biome-ignore-all lint/a11y/noLabelWithoutControl: <explanation> */
import { useCombobox } from 'downshift'
import { Popover } from 'radix-ui'
import {
  type FC,
  useEffect,
  useMemo,
  useRef, // added useRef
  useState,
} from 'react'
import { PiCaretUpDown, PiCheck, PiX } from 'react-icons/pi'
import { useMatchSorter } from '../../../hooks/use-match-sorter.js'
import { tw } from '../../../lib/tw.js'
import { DivButton } from '../../div-button.js'
import { usePortalContainer } from '../../portal-container.js'
import {
  INPUT_BORDER_CLASSNAME,
  INPUT_BORDER_ERROR_CLASSNAME,
  INPUT_VALUE_COLOR_CLASSNAME,
} from './shared.js'

export interface PickerProps {
  id?: string
  options: Array<{
    value: string
    label: string
  }>
  value?: string
  onChange?: (value: string | undefined) => void
  className?: string
  placeholder?: string
  required?: boolean
  hasError?: boolean
}

export const Picker: FC<PickerProps> = ({
  id,
  options,
  value,
  onChange,
  className,
  placeholder,
  required = true,
  hasError = false,
}) => {
  const portalContainerRef = usePortalContainer()

  const [isOpen, setOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null) // ref to focus input when opening

  const filteredItems = useMatchSorter({
    items: options,
    keys: ['label'],
    searchTerm: inputValue,
  })

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value) ?? null,
    [options, value]
  )

  const {
    getInputProps,
    getMenuProps,
    getItemProps,
    getLabelProps,
    highlightedIndex,
    selectItem,
    setInputValue: setDsInputValue,
    setHighlightedIndex,
  } = useCombobox({
    defaultHighlightedIndex: 0,
    inputValue,
    isOpen,
    items: filteredItems,
    itemToString: (item) => (item ? item.label : ''),
    onInputValueChange: (changes) => {
      setInputValue(changes.inputValue ?? '')
    },
    onSelectedItemChange: ({ selectedItem }) => {
      onChange?.(selectedItem ? selectedItem.value : required ? '' : undefined)
      setOpen(false)
    },
    selectedItem: selectedOption,
  })

  useEffect(() => {
    if (!isOpen) {
      setInputValue('')
      setDsInputValue('')
    } else {
      // focus input when popover opens so ArrowDown directly moves highlight
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [isOpen, setDsInputValue])

  useEffect(() => {
    if (isOpen && filteredItems.length > 0) {
      if (highlightedIndex < 0 || highlightedIndex >= filteredItems.length) {
        setHighlightedIndex(0)
      }
    }
  }, [isOpen, filteredItems, highlightedIndex, setHighlightedIndex])

  return (
    <>
      <label {...getLabelProps()} className="sr-only">
        {placeholder || 'Auswahl'}
      </label>
      <Popover.Root
        open={isOpen}
        onOpenChange={(o) => {
          setOpen(o)
          if (o) {
            setInputValue('')
            setDsInputValue('')
          }
        }}
      >
        <Popover.Trigger
          id={id}
          role="combobox"
          aria-expanded={isOpen}
          aria-invalid={!!hasError || undefined}
          className={tw(
            INPUT_BORDER_CLASSNAME,
            INPUT_VALUE_COLOR_CLASSNAME,
            'flex items-center justify-between bg-white px-3 py-2 text-left transition-all placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50',
            !selectedOption && 'text-gray-400',
            hasError && INPUT_BORDER_ERROR_CLASSNAME,
            className
          )}
        >
          <span className="truncate">
            {selectedOption?.label || placeholder}
          </span>
          <div className="flex items-center gap-1">
            {!required && selectedOption && (
              <DivButton
                aria-label="Auswahl entfernen"
                className="cursor-pointer rounded-sm p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                onMouseDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                }}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onChange?.(undefined)
                }}
              >
                <PiX className="size-4" />
              </DivButton>
            )}
            <PiCaretUpDown className="ml-1 text-gray-400" />
          </div>
        </Popover.Trigger>

        {!isOpen && (
          // add props to dummy components to satisfy downshift
          <div className="hidden">
            <input {...getInputProps()} />
            <ul {...getMenuProps()} />
          </div>
        )}

        <Popover.Portal container={portalContainerRef?.current}>
          <Popover.Content
            className="z-50 min-w-60 p-0 data-[state=closed]:hidden"
            sideOffset={4}
            hideWhenDetached
            align="end"
          >
            <div className="rounded-md border border-gray-200 bg-white shadow-lg">
              {
                <div className={tw('p-2')}>
                  <input
                    {...getInputProps({
                      className: tw(
                        INPUT_BORDER_CLASSNAME,
                        INPUT_VALUE_COLOR_CLASSNAME,
                        'flex w-full items-center justify-between rounded-sm bg-white px-3 py-2 text-left transition-all outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50'
                      ),
                      placeholder: 'Suchen...',
                      ref: inputRef, // attach ref
                    })}
                  />
                </div>
              }

              <ul
                {...getMenuProps({
                  className:
                    'scrollbar-thin max-h-[300px] overflow-y-scroll m-0 p-0 list-none',
                })}
              >
                {isOpen && filteredItems.length === 0 && (
                  <li className="p-2 text-xs text-gray-500">
                    {inputValue.trim().length > 0
                      ? 'Keine Treffer'
                      : options.length === 0
                        ? 'Keine Optionen verfügbar'
                        : 'Keine weiteren Optionen'}
                  </li>
                )}
                {isOpen &&
                  filteredItems.map((item, index) => (
                    <li
                      key={item.value}
                      {...getItemProps({
                        className: tw(
                          'relative flex cursor-pointer items-center gap-2 rounded-sm p-2 pl-8 text-sm text-gray-700 select-none',
                          highlightedIndex === index &&
                            'bg-brand-100 text-gray-900'
                        ),
                        index,
                        item,
                        onClick: () => {
                          // Close popover if clicking the already selected item instead of re-selecting it (Downshift would not trigger onSelectedItemChange otherwise)
                          if (value === item.value) {
                            setOpen(false)
                          } else {
                            selectItem(item)
                          }
                        },
                      })}
                    >
                      {value === item.value && (
                        <span className="absolute left-2 text-brand-500">
                          <PiCheck />
                        </span>
                      )}
                      <span>{item.label}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </>
  )
}
