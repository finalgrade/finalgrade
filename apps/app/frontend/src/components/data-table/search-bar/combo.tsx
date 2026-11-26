import {
  autoUpdate,
  FloatingPortal,
  flip,
  offset,
  useFloating,
} from '@floating-ui/react'
import { Slot } from 'radix-ui'
import {
  createContext,
  type FC,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
} from 'react'
import {
  ComboBoxStoreProvider,
  useComboBoxStore,
  useRawComboBoxStore,
  type ValueDetail,
} from './store.js'

const createContentId = (id: string): string => {
  return `combo-box-content-${id}`
}

const createInputId = (id: string): string => {
  return `combo-box-input-${id}`
}

const createItemId = (id: string, value: string): string => {
  // Ids must not contain whitespace (aria-activedescendant), values may
  return `combo-box-item-${id}-${encodeURIComponent(value)}`
}

interface ComboBoxContextValue {
  id: string
  onValueChange?: RootProps['onValueChange']
  setReference?: (node: Element | null) => void
  setFloating?: (node: HTMLElement | null) => void
  floatingStyles?: React.CSSProperties
  value: string
  submittedRef: React.RefObject<boolean>
  submitOnBlur: boolean
}

const ComboBoxContext = createContext<ComboBoxContextValue>({
  id: '',
  submitOnBlur: false,
  submittedRef: { current: false },
  value: '',
})

const useComboBoxContext = () => {
  const context = use(ComboBoxContext)
  if (!context) {
    throw new Error('useComboBoxContext must be used within a ComboBoxProvider')
  }
  return context
}

export interface RootProps {
  id?: string
  value: string
  onValueChange?: (detail: ValueDetail) => void
  children?: React.ReactNode
  asChild?: boolean
  className?: string
  allowCustomValue?: boolean
  required?: boolean
  submitOnBlur?: boolean
}

export const Root: FC<RootProps> = ({ ...rest }) => {
  return (
    <ComboBoxStoreProvider>
      <InnerRoot {...rest} />
    </ComboBoxStoreProvider>
  )
}

const InnerRoot: FC<RootProps> = ({
  onValueChange,
  asChild,
  value,
  allowCustomValue = false,
  required = false,
  submitOnBlur = false,
  id: externalId,
  ...rest
}) => {
  const Comp = asChild ? Slot.Root : 'div'
  const _id = useId()
  const id = externalId || _id
  const isOpen = useComboBoxStore((s) => s.getIsOpen())
  const store = useRawComboBoxStore()
  const submittedRef = useRef(false)

  const handleValueChange = useCallback(
    (detail: ValueDetail) => {
      if (detail.reason === 'submit') {
        submittedRef.current = true
      }
      onValueChange?.(detail)
    },
    [onValueChange]
  )

  useEffect(() => {
    store.setState({
      allowCustomValue,
      required,
    })
  }, [allowCustomValue, required, store])

  const { refs, floatingStyles } = useFloating({
    middleware: [offset(6), flip()],
    open: isOpen,
    placement: 'bottom-start',
    whileElementsMounted: autoUpdate,
  })

  const contextValue = useMemo(
    () =>
      ({
        floatingStyles,
        id,
        onValueChange: handleValueChange,
        setFloating: refs.setFloating,
        setReference: refs.setReference,
        submitOnBlur,
        submittedRef,
        value,
      }) satisfies ComboBoxContextValue,
    [
      handleValueChange,
      refs.setReference,
      refs.setFloating,
      floatingStyles,
      value,
      id,
      submitOnBlur,
    ]
  )

  return (
    <ComboBoxContext value={contextValue}>
      <Comp {...rest} data-part="root" />
    </ComboBoxContext>
  )
}

export interface ControlProps
  extends React.InputHTMLAttributes<HTMLDivElement> {
  className?: string
}

export const Control: FC<ControlProps> = ({ ...rest }) => {
  const { setReference } = useComboBoxContext()
  return (
    <div
      ref={setReference as React.Ref<HTMLDivElement>}
      {...rest}
      data-part="control"
    />
  )
}

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string
  ref?: React.Ref<HTMLInputElement>
}

export const Input: FC<InputProps> = ({
  ref,
  onFocus,
  onBlur,
  style,
  ...rest
}) => {
  const { onValueChange, value, id, submittedRef, submitOnBlur } =
    useComboBoxContext()
  const inputId = createInputId(id)
  const hiddenSpaRef = useRef<HTMLSpanElement>(null)

  const _ref = useRef<HTMLInputElement>(null)
  const inputRef = (ref || _ref) as React.RefObject<HTMLInputElement | null>

  const inputValue = value

  useEffect(() => {
    if (hiddenSpaRef.current && !style?.width) {
      inputRef.current?.style.setProperty(
        'width',
        `${hiddenSpaRef.current.offsetWidth + 2}px`
      )
    }
  }, [inputRef, inputValue, style?.width])

  const isOpen = useComboBoxStore((s) => s.getIsOpen())
  const required = useComboBoxStore((s) => s.required)

  const store = useRawComboBoxStore()

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const { key } = e

    if (key === 'ArrowDown') {
      e.preventDefault()
      const s = store.getState()
      s.highlightNextItem(value)
      return
    }

    if (key === 'ArrowUp') {
      e.preventDefault()
      const s = store.getState()
      s.highlightPrevItem(value)
      return
    }

    if (key === 'Enter') {
      e.preventDefault()
      const s = store.getState()

      const highlightedValue = s.getEffectiveHighlightedValue(value)
      const highlightedItem = s.items.find(
        (item) => item.value === highlightedValue
      )

      const nextValue = highlightedItem
        ? highlightedItem.value
        : value?.trim() || ''

      onValueChange?.(
        s.getValueDetails(nextValue, { reason: 'submit', validate: true })
      )
      s.setSuppressOpen(true)
      return
    }
  }

  const highlightedValue = useComboBoxStore(
    useCallback((s) => s.getEffectiveHighlightedValue(value), [value])
  )

  return (
    <div className="flex w-full shrink-0 items-stretch gap-1" data-part="input">
      <input
        id={inputId}
        type="text"
        style={{
          flexShrink: 0,
          ...style,
        }}
        value={inputValue}
        onChange={(e) => {
          const s = store.getState()
          s.setSuppressOpen(false)
          submittedRef.current = false
          const nextValue = e.target.value

          const valueDetails = s.getValueDetails(nextValue, {
            reason: 'change',
            validate: false,
          })

          onValueChange?.(valueDetails)

          const nextHighlightedValue =
            valueDetails.value === nextValue ? valueDetails.value : null

          if (
            nextHighlightedValue &&
            nextHighlightedValue !== highlightedValue
          ) {
            s.highlightItemByValue(nextHighlightedValue)
          }
        }}
        onFocus={(e) => {
          const s = store.getState()
          s.setInputHasFocus(true)
          s.setSuppressOpen(false)
          onFocus?.(e)
        }}
        onBlur={(e) => {
          const s = store.getState()
          s.setInputHasFocus(false)
          if (submittedRef.current) {
            submittedRef.current = false
          } else if (submitOnBlur) {
            onValueChange?.(
              s.getValueDetails(value, {
                reason: 'submit',
                validate: true,
              })
            )

            submittedRef.current = false
            s.setSuppressOpen(true)
          }

          onBlur?.(e)
        }}
        onKeyDown={(e) => {
          handleKeyDown(e)
        }}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        // credits: https://stackoverflow.com/questions/15738259/disabling-chrome-autofill
        autoComplete="one-time-code"
        role="combobox"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-controls={createContentId(id)}
        aria-activedescendant={
          highlightedValue ? createItemId(id, highlightedValue) : undefined
        }
        aria-required={required || undefined}
        data-closed={isOpen ? undefined : ''}
        data-open={isOpen ? '' : undefined}
        ref={inputRef}
        {...rest}
      />
      <span
        ref={hiddenSpaRef}
        aria-hidden="true"
        className="pointer-events-none absolute -z-50 shrink-0 font-medium whitespace-pre opacity-0"
      >
        {inputValue}
      </span>
    </div>
  )
}

export interface ContentProps
  extends React.InputHTMLAttributes<HTMLDivElement> {
  className?: string
  asChild?: boolean
}

export const Content: FC<ContentProps> = ({ asChild, ...rest }) => {
  const Comp = asChild ? Slot.Root : 'div'
  const { setFloating, floatingStyles, id } = useComboBoxContext()
  const isOpen = useComboBoxStore((s) => s.getIsOpen())

  const contentId = createContentId(id)

  return (
    <FloatingPortal>
      <Comp
        id={contentId}
        ref={setFloating}
        style={{ ...floatingStyles, display: isOpen ? 'block' : 'none' }}
        onMouseDown={(e) => e.preventDefault()}
        {...rest}
        role="listbox"
        data-part="content"
      />
    </FloatingPortal>
  )
}

export interface ItemProps extends React.InputHTMLAttributes<HTMLDivElement> {
  className?: string
  value: string
  asChild?: boolean
}

export const Item: FC<ItemProps> = ({ value: itemValue, ...rest }) => {
  const { onValueChange, value, id } = useComboBoxContext()
  const Comp = rest.asChild ? Slot.Root : 'div'
  const ref = useRef<HTMLDivElement>(null)

  const itemId = createItemId(id, itemValue)

  const isVisible = useComboBoxStore(
    useCallback((s) => s.getItemIsVisible(itemValue, value), [itemValue, value])
  )

  const isHighlighted = useComboBoxStore(
    useCallback(
      (s) => s.getEffectiveHighlightedValue(value) === itemValue,
      [itemValue, value]
    )
  )

  const isSelected = value === itemValue

  const store = useRawComboBoxStore()

  useEffect(() => {
    if (isHighlighted) {
      ref.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [isHighlighted])

  useEffect(() => {
    const s = store.getState()
    s.addItem({ ref: ref.current || null, value: itemValue })

    return () => {
      s.removeItemByValue(itemValue)
    }
  }, [itemValue, store])

  const handleMouseDownOnItem = () => {
    const s = store.getState()

    onValueChange?.(
      s.getValueDetails(itemValue, {
        reason: 'submit',
        validate: false,
      })
    )
    s.setSuppressOpen(true)
  }

  if (!isVisible) {
    return null
  }

  return (
    <Comp
      {...rest}
      onMouseDown={(e) => {
        e.preventDefault()
        handleMouseDownOnItem()
      }}
      ref={ref}
      id={itemId}
      data-highlighted={isHighlighted ? '' : undefined}
      data-selected={isSelected ? '' : undefined}
      data-part="item"
      role="option"
      aria-selected={isSelected}
      tabIndex={-1}
    />
  )
}

export interface EmptyProps extends React.InputHTMLAttributes<HTMLDivElement> {
  className?: string
  asChild?: boolean
}

export const Empty: FC<EmptyProps> = ({ asChild, ...rest }) => {
  const { value } = useComboBoxContext()
  const Comp = asChild ? Slot.Root : 'div'

  const isEmpty = useComboBoxStore(
    useCallback(
      (s) => !s.items.some((item) => s.getItemIsVisible(item.value, value)),
      [value]
    )
  )

  if (!isEmpty) {
    return null
  }

  return <Comp {...rest} data-part="empty" />
}

export const ComboBox = {
  Content,
  Control,
  Empty,
  Input,
  Item,
  Root,
}
