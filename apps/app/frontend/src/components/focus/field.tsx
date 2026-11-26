import {
  cloneElement,
  type FC,
  isValidElement,
  type KeyboardEvent,
  type ReactElement,
  use,
  useEffect,
  useRef,
} from 'react'
import { FocusContext } from './context.js'

export interface FieldProps {
  id: string
  x: number
  y: number
  children: ReactElement
  disabled?: boolean
}

export const Field: FC<FieldProps> = ({
  id,
  x,
  y,
  children,
  disabled = false,
}) => {
  const ctx = use(FocusContext)
  if (!ctx) {
    throw new Error('Focus.Field must be used within Focus.Provider')
  }

  const { register, unregister, findNext } = ctx
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    register({ disabled, id, ref, x, y })
    return () => unregister(id)
  }, [id, x, y, disabled])

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (disabled) {
      return
    }

    const el = e.currentTarget as HTMLElement
    const tag = el.tagName
    const isTextInput = tag === 'INPUT' || tag === 'TEXTAREA'

    if (e.key === 'ArrowLeft') {
      if (isTextInput) {
        const inputEl = el as HTMLInputElement | HTMLTextAreaElement
        const atStart = (inputEl.selectionStart ?? 0) === 0
        if (!atStart) {
          return
        }
      }
      e.preventDefault()
      const next = findNext({ x, y }, 'left')
      next?.ref.current?.focus()
    }

    if (e.key === 'ArrowRight') {
      if (isTextInput) {
        const inputEl = el as HTMLInputElement | HTMLTextAreaElement
        const len = inputEl.value?.length ?? 0
        const atEnd = (inputEl.selectionStart ?? 0) === len
        if (!atEnd) {
          return
        }
      }
      e.preventDefault()
      const next = findNext({ x, y }, 'right')
      next?.ref.current?.focus()
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const next = findNext({ x, y }, 'up')
      next?.ref.current?.focus()
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = findNext({ x, y }, 'down')
      next?.ref.current?.focus()
    }
  }

  if (!isValidElement(children)) {
    throw new Error('Focus.Field expects a single React element as child')
  }

  const childOnKeyDown = (
    children.props as { onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void }
  ).onKeyDown
  const mergedOnKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    handleKeyDown(e)
    childOnKeyDown?.(e as any)
  }

  // We cast to any to attach a ref via cloneElement because the React type defs disallow 'ref' in props, while React at runtime supports it.
  // eslint-disable-next-line react-hooks/refs
  return cloneElement(children as any, {
    onKeyDown: mergedOnKeyDown,
    ref,
  })
}
