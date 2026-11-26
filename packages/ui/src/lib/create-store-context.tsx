import { createContext, type ReactNode, use, useState } from 'react'
import type { StoreApi } from 'zustand'
import { useStoreWithEqualityFn } from 'zustand/traditional'

export function createStoreContext<TState, TProps>(
  name: string,
  createStore: (props: TProps) => StoreApi<TState>
) {
  const StoreContext = createContext<StoreApi<TState>>(
    createStore({} as TProps)
  )

  const StoreProvider: React.FC<{ children: ReactNode } & TProps> = ({
    children,
    ...props
  }) => {
    const [useStore] = useState(() => createStore(props as TProps))
    return <StoreContext value={useStore}>{children}</StoreContext>
  }

  const useRawStore = () => {
    const store = use(StoreContext)
    return store
  }

  const _useStore = <T,>(
    selector: (state: TState) => T,
    equalityFn?: (a: T, b: T) => boolean
  ): T => {
    const store = use(StoreContext)
    if (!store) {
      throw new Error('useStore must be used within a StoreProvider')
    }

    return useStoreWithEqualityFn(store, selector, equalityFn)
  }

  return [StoreProvider, _useStore, useRawStore] as const
}
