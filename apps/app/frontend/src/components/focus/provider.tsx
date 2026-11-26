import { type FC, type ReactNode, useMemo, useState } from 'react'
import {
  FocusContext,
  type FocusContextValue,
  type FocusRegistryItem,
} from './context.js'

export interface ProviderProps {
  children: ReactNode
  groupId: string
  loop?: boolean
}

export const Provider: FC<ProviderProps> = ({
  children,
  groupId,
  loop = false,
}) => {
  const [items, setItems] = useState<Map<string, FocusRegistryItem>>(new Map())

  const register = (item: FocusRegistryItem) => {
    setItems((prev) => {
      const copy = new Map(prev)
      copy.set(item.id, item)
      return copy
    })
  }

  const unregister = (id: string) => {
    setItems((prev) => {
      const copy = new Map(prev)
      copy.delete(id)
      return copy
    })
  }

  const findNext: FocusContextValue['findNext'] = (from, direction) => {
    const candidates = Array.from(items.values()).filter((i) => !i.disabled)

    if (direction === 'left') {
      const row = candidates.filter((i) => i.y === from.y)
      const left = row.filter((i) => i.x < from.x).sort((a, b) => b.x - a.x)
      if (left[0]) {
        return left[0]
      }
      if (loop) {
        return row.sort((a, b) => b.x - a.x)[0]
      }
    }

    if (direction === 'right') {
      const row = candidates.filter((i) => i.y === from.y)
      const right = row.filter((i) => i.x > from.x).sort((a, b) => a.x - b.x)
      if (right[0]) {
        return right[0]
      }
      if (loop) {
        return row.sort((a, b) => a.x - b.x)[0]
      }
    }

    if (direction === 'up') {
      const col = candidates.filter((i) => i.x === from.x)
      const above = col.filter((i) => i.y < from.y).sort((a, b) => b.y - a.y)
      if (above[0]) {
        return above[0]
      }
      if (loop) {
        return col.sort((a, b) => b.y - a.y)[0]
      }
    }

    if (direction === 'down') {
      const col = candidates.filter((i) => i.x === from.x)
      const below = col.filter((i) => i.y > from.y).sort((a, b) => a.y - b.y)
      if (below[0]) {
        return below[0]
      }
      if (loop) {
        return col.sort((a, b) => a.y - b.y)[0]
      }
    }

    return undefined
  }

  const value: FocusContextValue = useMemo(
    () => ({ findNext, groupId, loop, register, unregister }),
    [items, loop, groupId, findNext]
  )

  return <FocusContext value={value}>{children}</FocusContext>
}
