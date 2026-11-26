import { createContext, type RefObject } from 'react'

export interface FocusCoords {
  x: number
  y: number
}

export interface FocusRegistryItem extends FocusCoords {
  id: string
  ref: RefObject<HTMLElement | null>
  disabled?: boolean
}

export interface FocusContextValue {
  register: (item: FocusRegistryItem) => void
  unregister: (id: string) => void
  findNext: (
    from: FocusCoords,
    direction: 'up' | 'down' | 'left' | 'right'
  ) => FocusRegistryItem | undefined
  loop: boolean
  groupId: string
}

export const FocusContext = createContext<FocusContextValue | null>(null)
