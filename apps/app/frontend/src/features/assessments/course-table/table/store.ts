import type { StoreApi } from 'zustand'
import { create, type UseBoundStore } from 'zustand/react'
import { zustandHmrFix } from '@/lib/zustand-hmr-fix.js'

export interface TableStoreState {
  scrollLeft: number
}

export interface TableStoreAction {
  setScrollerScrollLeft: (scrollLeft: number) => void
}

export type TableStore = TableStoreState & TableStoreAction

export const useTableStore = create<TableStore>((set, get) => ({
  scrollLeft: 0,
  setScrollerScrollLeft: (scrollLeft) => {
    const oldState = get()
    const oldScrollLeft = oldState.scrollLeft
    const nextScrollLeft = Math.round(scrollLeft)
    if (oldScrollLeft === nextScrollLeft) {
      return
    }

    set(() => ({ scrollLeft: nextScrollLeft }))
  },
}))

zustandHmrFix('course-table-store', useTableStore)

export type TableStoreApi = UseBoundStore<StoreApi<TableStore>>
