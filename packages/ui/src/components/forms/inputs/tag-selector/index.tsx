/** biome-ignore-all lint/a11y/useSemanticElements: its fine here */
/** biome-ignore-all lint/a11y/noLabelWithoutControl: its fine here */
/** biome-ignore-all lint/a11y/useAriaPropsSupportedByRole: its fine here */

import { Popover } from 'radix-ui'
import { useCallback, useEffect, useRef, useState } from 'react'
import { PiCaretUpDown, PiX } from 'react-icons/pi'
import { tw } from '../../../../lib/tw.js'
import { ScrollArea } from '../../../scroll-area.js'
import { INPUT_VALUE_COLOR_CLASSNAME } from '../shared.js'
import type { TagSelectorOption } from './types.js'
import { useChipsModel } from './use-chips-model.js'
import { useChipsCombobox } from './use-combobox.js'

export interface TagSelectorProps {
  id?: string
  options: TagSelectorOption[]
  pinnedOptions?: string[]
  value: string[]
  onChange?: (values: string[]) => void
  className?: string
  placeholder?: string
  disabled?: boolean
  openOnInputInteraction?: boolean
  unremoveableValues?: string[]
}

export const TagSelector = ({
  id,
  options,
  pinnedOptions = [],
  value,
  onChange,
  className,
  placeholder = 'Select...',
  disabled,
  openOnInputInteraction = false,
  unremoveableValues = [],
}: TagSelectorProps) => {
  const [inputValue, setInputValue] = useState('')
  const [focusIndex, setFocusIndex] = useState(-1) // -1 = input
  const chipsRef = useRef<(HTMLButtonElement | null)[]>([])
  const inputRef = useRef<HTMLInputElement | null>(null)
  const lastDirectionRef = useRef<'left' | 'right' | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [chipFocusVisible, setChipFocusVisible] = useState(false)

  const { chips, isChipSelected, togglePinned, removeUnpinned } = useChipsModel(
    options,
    value,
    pinnedOptions,
    (next) => onChange?.(next)
  )

  const {
    isOpen,
    highlightedIndex,
    listItems,
    getMenuProps,
    getItemProps,
    getInputProps,
    getLabelProps,
    getToggleButtonProps,
    openMenu,
  } = useChipsCombobox({
    addValue: (v) => {
      if (!value.includes(v)) {
        onChange?.([...value, v])
      }
      setInputValue('')
    },
    disabled,
    inputValue,
    openOnInputInteraction,
    options,
    setInputValue,
    values: value,
  })

  const focusChip = useCallback(
    (index: number) => {
      if (disabled) {
        return
      }
      if (index < 0) {
        inputRef.current?.focus()
        setFocusIndex(-1)
        return
      }
      chipsRef.current[index]?.focus()
      setFocusIndex(index)
    },
    [disabled]
  )

  useEffect(() => {
    if (focusIndex >= chips.length) {
      focusChip(-1)
    }
  }, [focusIndex, chips.length, focusChip])

  const removeChip = (chipIndex: number, viaKeyboard: boolean) => {
    const chip = chips[chipIndex]
    if (!chip || chip.pinned) {
      return
    }
    if (unremoveableValues.includes(chip.value)) {
      return
    }
    const wasDirectionRight = lastDirectionRef.current === 'right'
    removeUnpinned(chip.value)
    const nextIndex = wasDirectionRight
      ? chipIndex < chips.length - 1
        ? chipIndex
        : -1
      : chipIndex - 1
    requestAnimationFrame(() => {
      focusChip(nextIndex)
      setChipFocusVisible(viaKeyboard && nextIndex >= 0)
    })
  }

  const handleChipKey = (
    e: React.KeyboardEvent,
    chipIndex: number,
    chip: (typeof chips)[number]
  ) => {
    if (disabled) {
      return
    }
    setChipFocusVisible(true)
    if (e.ctrlKey && (e.key === ' ' || e.code === 'Space')) {
      e.preventDefault()
      lastDirectionRef.current = null
      focusChip(-1)
      setChipFocusVisible(false)
      openMenu()
      return
    }
    if (isOpen && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      return
    }
    if (isOpen && (e.key === 'Backspace' || e.key === 'Delete')) {
      e.preventDefault()
      return
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      if (chipIndex === 0) {
        return
      }
      lastDirectionRef.current = 'left'
      focusChip(chipIndex - 1)
      return
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      lastDirectionRef.current = 'right'
      const target = chipIndex + 1 < chips.length ? chipIndex + 1 : -1
      focusChip(target)
      if (target === -1) {
        setChipFocusVisible(false)
      }
      return
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault()
      if (chip.pinned) {
        togglePinned(chip.value)
      } else if (!unremoveableValues.includes(chip.value)) {
        removeChip(chipIndex, true)
      }
      return
    }
    if (e.key === ' ' || e.key === 'Enter') {
      if (chip.pinned) {
        e.preventDefault()
        togglePinned(chip.value)
        return
      }
      if (e.key === ' ') {
        e.preventDefault()
        if (!unremoveableValues.includes(chip.value)) {
          removeChip(chipIndex, true)
        }
      }
    }
  }

  const handleInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) {
      return
    }
    if (e.ctrlKey && (e.key === ' ' || e.code === 'Space')) {
      e.preventDefault()
      openMenu()
      return
    }
    if (isOpen) {
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'Backspace' ||
        e.key === 'Delete'
      ) {
        return
      }
    }
    if (
      (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
      inputValue.length === 0
    ) {
      if (e.key === 'ArrowLeft' && chips.length > 0) {
        e.preventDefault()
        lastDirectionRef.current = 'left'
        setChipFocusVisible(true)
        focusChip(chips.length - 1)
      } else if (e.key === 'ArrowRight') {
        lastDirectionRef.current = 'right'
      }
      return
    }
    if (
      (e.key === 'Backspace' || e.key === 'Delete') &&
      inputValue.length === 0 &&
      focusIndex === -1 &&
      chips.length > 0
    ) {
      e.preventDefault()
      lastDirectionRef.current = 'left'
      setChipFocusVisible(true)
      focusChip(chips.length - 1)
    }
  }

  const inputProps = getInputProps({
    disabled,
    onClick: () => {
      if (openOnInputInteraction && !isOpen && !disabled) {
        openMenu()
      }
    },
    onFocus: () => setFocusIndex(-1),
    onKeyDown: handleInputKey,
    ref: (el: HTMLInputElement | null) => {
      inputRef.current = el
    },
  })

  return (
    <Popover.Root open={isOpen} modal={false}>
      <div ref={rootRef} className={tw('relative', className)}>
        <div className="flex flex-col gap-1">
          <Popover.Anchor asChild>
            <div
              className={tw(
                'rounded-sm border border-gray-300 transition-colors',
                INPUT_VALUE_COLOR_CLASSNAME,
                'flex flex-wrap items-center gap-2 rounded-md bg-white p-2',
                disabled && 'opacity-60 cursor-not-allowed'
              )}
              role="group"
              aria-label="Tags"
              id={id}
            >
              {chips.map((chip, idx) => {
                const isFocused = focusIndex === idx
                const isSelected = isChipSelected(chip.value)
                const isRemoveable = !unremoveableValues.includes(chip.value)
                return (
                  <div
                    key={chip.value}
                    data-focus={isFocused || undefined}
                    data-selected={isSelected || undefined}
                    role={chip.pinned ? 'checkbox' : undefined}
                    aria-checked={chip.pinned ? isSelected : undefined}
                    className={tw(
                      'flex items-center rounded-sm border border-transparent text-sm outline-0 transition-colors select-none',
                      'bg-gray-100 text-gray-700',
                      !isSelected && 'hover:bg-gray-200',
                      isSelected &&
                        'bg-brand-100 text-gray-900 border-brand-300',
                      isFocused &&
                        chipFocusVisible &&
                        'ring-2 ring-brand-400 ring-offset-0'
                    )}
                  >
                    <button
                      type="button"
                      className={tw(
                        'py-1 pl-2 text-left outline-0',
                        chip.pinned && 'pr-2 cursor-pointer',
                        !isRemoveable && 'pr-2'
                      )}
                      ref={(el) => {
                        chipsRef.current[idx] = el
                      }}
                      tabIndex={-1}
                      onKeyDown={(e) => handleChipKey(e, idx, chip)}
                      onMouseDown={() => {
                        // mouse interactions should not show the keyboard focus ring
                        setChipFocusVisible(false)
                      }}
                      onClick={() => {
                        lastDirectionRef.current = null
                        setChipFocusVisible(false)
                        if (disabled) {
                          return
                        }
                        if (chip.pinned) {
                          togglePinned(chip.value)
                        }
                        focusChip(idx)
                      }}
                    >
                      {chip.label}
                    </button>
                    {!chip.pinned && isRemoveable && (
                      <button
                        type="button"
                        aria-label={`Remove ${chip.label}`}
                        className="flex cursor-pointer items-center px-2 py-1 text-gray-500 hover:text-gray-700"
                        tabIndex={-1}
                        onClick={(e) => {
                          e.stopPropagation()
                          lastDirectionRef.current = null
                          setChipFocusVisible(false)
                          removeChip(idx, false)
                        }}
                      >
                        <PiX />
                      </button>
                    )}
                  </div>
                )
              })}
              <div className="flex grow items-center gap-1">
                <label {...getLabelProps()} className="sr-only">
                  {placeholder}
                </label>

                <input
                  data-focus={focusIndex === -1 ? 'true' : undefined}
                  placeholder={placeholder}
                  className="w-full bg-transparent p-1 text-sm outline-0 placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50"
                  {...inputProps}
                />
                <button
                  aria-label="toggle menu"
                  className="cursor-pointer rounded-sm p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  type="button"
                  {...getToggleButtonProps({ disabled })}
                >
                  <PiCaretUpDown />
                </button>
              </div>
            </div>
          </Popover.Anchor>
        </div>

        {!isOpen && (
          // add props to dummy components to satisfy downshift
          <div className="hidden">
            <ul {...getMenuProps()} />
          </div>
        )}

        <Popover.Portal>
          <Popover.Content
            side="bottom"
            align="start"
            sideOffset={4}
            //onOpenAutoFocus={fixRadixAutoFocus}
            onOpenAutoFocus={(e) => {
              e.preventDefault()
            }}
            onCloseAutoFocus={(e) => {
              e.preventDefault()
            }}
            className="z-30 overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg"
            style={{
              height:
                'max(20rem, var(--radix-popover-content-available-height))',
              width: 'var(--radix-popover-anchor-width)',
            }}
          >
            <ScrollArea.Root className="size-full">
              <ScrollArea.Viewport
                className="size-full overscroll-contain"
                {...getMenuProps()}
              >
                <ul className="m-0 list-none p-0">
                  {isOpen &&
                    listItems.map((item, index) => (
                      <li
                        key={item.value}
                        className={tw(
                          'cursor-pointer px-3 py-2 text-sm text-gray-700 transition-colors',
                          highlightedIndex === index &&
                            'bg-brand-100 text-gray-900'
                        )}
                        {...getItemProps({ index, item })}
                      >
                        <div>{item.label}</div>
                        {item.description && (
                          <div className="text-gray-500">
                            {item.description}
                          </div>
                        )}
                      </li>
                    ))}
                  {isOpen && !listItems.length && (
                    <li
                      className="px-3 py-2 text-sm text-gray-500"
                      aria-live="polite"
                    >
                      {inputValue.trim().length > 0
                        ? 'Keine Treffer'
                        : options.length === value.length
                          ? options.length === 0
                            ? 'Keine Optionen verfügbar'
                            : 'Keine weiteren Optionen'
                          : 'Keine Optionen verfügbar'}
                    </li>
                  )}
                </ul>
              </ScrollArea.Viewport>
            </ScrollArea.Root>
          </Popover.Content>
        </Popover.Portal>
      </div>
    </Popover.Root>
  )
}
