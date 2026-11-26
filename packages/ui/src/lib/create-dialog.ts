import { create } from 'zustand'

export type DialogStore<P> = {
  isOpen: boolean
  props: P | undefined
  open: (...props: undefined extends P ? [] : [P]) => void
  close: () => void
  setState: (
    nextState: Partial<{ isOpen?: boolean; props?: Partial<P> }>
  ) => void
}

export type DialogState<P> = {
  isOpen: boolean
  props: P
  open: (props: P) => void
  close: () => void
  setState: (
    fnOrState:
      | ((
          state: DialogState<P>
        ) => Partial<{ isOpen?: boolean; props?: Partial<P> }>)
      | Partial<{ isOpen?: boolean; props?: Partial<P> }>
  ) => void
}

export type DialogResult<P> = (<S>(fn: (state: DialogState<P>) => S) => S) & {
  open: (...props: P extends undefined ? never[] : [P]) => void
  setState: (
    fnOrState:
      | ((
          state: DialogState<P>
        ) => Partial<{ isOpen?: boolean; props?: Partial<P> }>)
      | Partial<{ isOpen?: boolean; props?: Partial<P> }>
  ) => void
  close: (open?: boolean) => void
}

export const createDialog = <P = undefined>(
  defaultProps?: P
): DialogResult<P> => {
  const useDialogStore = create<DialogState<P>>((set, get) => ({
    close: () => set({ isOpen: false }),
    isOpen: false,
    open: (props: P) => {
      set({
        isOpen: true,
        props,
      })
    },
    props: defaultProps as P,
    setState: (fnOrState) => {
      if (typeof fnOrState === 'function') {
        set((state) => {
          const _nextPartialFromCallback = (
            fnOrState as (
              state: DialogState<P>
            ) => Partial<{ isOpen?: boolean; props?: Partial<P> }>
          )(state)
          return {
            isOpen: _nextPartialFromCallback.isOpen ?? state.isOpen,
            props: {
              ...get().props,
              ..._nextPartialFromCallback.props,
            } as P,
          }
        })
      } else {
        set((state) => {
          const nextPartialObj = fnOrState as Partial<{
            isOpen?: boolean
            props?: Partial<P>
          }>
          return {
            isOpen: nextPartialObj.isOpen ?? state.isOpen,
            props: {
              ...get().props,
              ...nextPartialObj.props,
            } as P,
          }
        })
      }
    },
  }))

  return Object.assign(useDialogStore, {
    close: (open?: boolean) => {
      if (open === true) {
        return
      }

      useDialogStore.getState().close()
    },
    open: (...args: any[]) =>
      useDialogStore.getState().open.bind(null, ...args)(),
    setState: useDialogStore.getState().setState,
  })
}
