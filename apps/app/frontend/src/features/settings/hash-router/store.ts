import { enableMapSet, produce } from 'immer'
import { create, type StoreApi, type UseBoundStore } from 'zustand'
import { buildHash, parseHash } from './helper.js'

enableMapSet()

export interface HashStateParams<T extends string> {
  validate: (page: string) => T
  defaultPage: T
  prefix: string
}

export interface HashState<T> {
  page: T | null
  detail: string | null
  hash: string
}

export interface HashRouterState<T extends string> {
  params: HashStateParams<T>
  state: HashState<T>
  blocker: (() => Promise<boolean>) | null
}

export interface HashRouterActions<T extends string> {
  setHashAsString: (hash: string) => void
  navigateTo: (input: { page: T; detail?: string | null }) => void
  navigateToParent: () => Promise<void>
  canNavigateToParent: () => boolean
  reset: () => void
  getPageId: (id: T) => string
  getPageDetail: (id: T) => string | null
  registerBlocker: (fn: () => Promise<boolean>) => void
  unregisterBlocker: () => void
  isBlocked: () => Promise<boolean>
  set: (
    fn: (
      s: HashRouterState<T> & HashRouterActions<T>
    ) =>
      | (HashRouterState<T> & HashRouterActions<T>)
      | Partial<HashRouterState<T> & HashRouterActions<T>>
  ) => void
}

export type HashRouterStore<T extends string> = UseBoundStore<
  StoreApi<HashRouterState<T> & HashRouterActions<T>>
>

export const createHashRouterStore = <T extends string>(
  params: HashStateParams<T>
): HashRouterStore<T> => {
  return create<HashRouterState<T> & HashRouterActions<T>>((set, get) => ({
    blocker: null,
    canNavigateToParent: () => {
      const s = get()
      return s.state.page !== null && s.state.detail !== null
    },
    getPageDetail: (page) => {
      const s = get()
      // typesafe helper
      return s.state.page === page ? s.state.detail : null
    },
    getPageId: (page) => {
      // typesafe helper
      return page
    },
    isBlocked: async () => {
      const s = get()
      if (!s.blocker) {
        return false
      }
      return !(await s.blocker())
    },
    navigateTo: async (input) => {
      const s = get()

      if (await s.isBlocked()) {
        return
      }

      const newHash = buildHash({
        detail: input.detail,
        page: input.page,
        prefix: s.params.prefix,
      })

      s.setHashAsString(newHash)
    },
    navigateToParent: async () => {
      const s = get()

      if (!s.canNavigateToParent()) {
        return
      }

      if (await s.isBlocked()) {
        return
      }

      const newHash = buildHash({
        page: s.state.page as T,
        prefix: s.params.prefix,
      })

      s.setHashAsString(newHash)
    },
    params,
    registerBlocker: (fn) => {
      set(
        produce((draft) => {
          draft.blocker = fn
        })
      )
    },
    reset: async () => {
      const s = get()

      if (await s.isBlocked()) {
        return
      }

      s.setHashAsString('')
      // Remove hash without causing a page reload
      history.pushState(
        '',
        document.title,
        window.location.pathname + window.location.search
      )
    },
    set: (fn) => set(produce(fn)),
    setHashAsString: (newHash) => {
      const s = get()
      const parsedHashState = parseHash<T>(newHash, s.params)

      if (parsedHashState.hash === s.state.hash) {
        return
      }

      s.set((draft) => {
        draft.state = parsedHashState
        return draft
      })

      window.location.hash = parsedHashState.hash
    },
    state: {
      detail: null,
      hash: '',
      page: null,
    },
    unregisterBlocker: () => {
      set(
        produce((draft) => {
          draft.blocker = null
        })
      )
    },
  }))
}
