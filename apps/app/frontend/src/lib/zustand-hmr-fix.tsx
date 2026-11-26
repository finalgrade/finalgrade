import type { UseBoundStore } from 'zustand'

// this is a helper function to fix the issue with zustand and HMR in development mode
// zustand loses the state when the module is reloaded, this function saves the state in the hot data and restores it when the module is reloaded
// credits: https://github.com/pmndrs/zustand/issues/934#issuecomment-2932960043
export const zustandHmrFix = (name: string, useStore: UseBoundStore<any>) => {
  const hot = import.meta.hot

  if (hot) {
    const savedState = hot.data[name]
    if (savedState) {
      const newState = { ...savedState, actions: useStore.getState().actions }
      useStore.setState(newState)
    }

    useStore.subscribe((state: any) => {
      const stateToSave = { ...state }
      delete stateToSave.actions
      hot.data[name] = stateToSave
    })
    hot.accept((newModule) => {
      if (newModule) {
        const savedState = hot.data[name]
        if (savedState) {
          const newState = {
            ...savedState,
            actions: useStore.getState().actions,
          }
          useStore.setState(newState)
        }
      }
    })
  }
}
