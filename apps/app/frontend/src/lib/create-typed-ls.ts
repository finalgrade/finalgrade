import { useEffect } from 'react'
import { create } from 'zustand'

// Check if we're in a browser environment
const isBrowser =
  typeof window !== 'undefined' && typeof localStorage !== 'undefined'

export interface TypedLocalStorageValue<T> {
  value: T
  expire: number
}

export interface TypedLocalStorageLib<T extends Record<string, any>> {
  setItem: <K extends keyof T>(key: K, value: T[K], expireMs?: number) => void
  deleteItem: <K extends keyof T>(key: K) => void
  onUpdateItem: <K extends keyof T>(
    key: K,
    callback: (value: T[K] | undefined) => void
  ) => () => void
  getItem: <K extends keyof T>(key: K) => T[K] | undefined
}

export type LocalStorageSetterFn<
  T extends Record<string, any>,
  K extends keyof T,
> = (
  input: T[K] | ((prev: T[K] | undefined) => T[K]),
  expireMs?: number
) => void

export type LocalStorageHookReturn<
  T extends Record<string, any>,
  K extends keyof T,
  D extends T[K] | undefined,
> = {
  data: D extends undefined ? T[K] | undefined : T[K]
  setData: LocalStorageSetterFn<T, K>
}

export function createTypedLocalStorage<T extends Record<string, any>>() {
  const typedLocalStorage: TypedLocalStorageLib<T> = {
    deleteItem: <K extends keyof T>(key: K) => {
      if (!isBrowser) {
        return
      }

      localStorage.removeItem(key as string)
      const event = new CustomEvent(`local-storage-update:${key as string}`, {
        detail: undefined,
      })
      window.dispatchEvent(event)
    },
    getItem: <K extends keyof T>(key: K): T[K] | undefined => {
      if (!isBrowser) {
        return undefined
      }

      const data = localStorage.getItem(key as string)

      if (!data) {
        return undefined
      }

      const parsedData: TypedLocalStorageValue<T[K]> = JSON.parse(data)

      // Check if item has the expected structure
      if (
        !(
          typeof parsedData === 'object' &&
          !!parsedData &&
          'expire' in parsedData &&
          'value' in parsedData
        )
      ) {
        return parsedData as T[K] | undefined
      }

      if (parsedData.expire && parsedData.expire < Date.now()) {
        localStorage.removeItem(key as string)
        return undefined
      }

      return parsedData.value
    },
    onUpdateItem: <K extends keyof T>(
      key: K,
      callback: (value: T[K] | undefined) => void
    ): (() => void) => {
      if (!isBrowser) {
        return () => {}
      }

      const customEventName = `local-storage-update:${key as string}`

      const handleStorageChange = (event: StorageEvent) => {
        if (event.key === key) {
          if (!event.newValue) {
            callback(undefined)
            return
          }

          // Parse as TypedLocalStorageValue and check expiration
          const parsedData: TypedLocalStorageValue<T[K]> = JSON.parse(
            event.newValue
          )

          if (parsedData.expire && parsedData.expire < Date.now()) {
            localStorage.removeItem(key as string)
            callback(undefined)
            return
          }

          callback(parsedData.value)
        }
      }

      const handleCustomEvent = (event: CustomEvent) => {
        callback(event.detail as T[K] | undefined)
      }

      window.addEventListener('storage', handleStorageChange)
      window.addEventListener(
        customEventName,
        handleCustomEvent as EventListener
      )

      return () => {
        window.removeEventListener('storage', handleStorageChange)
        window.removeEventListener(
          customEventName,
          handleCustomEvent as EventListener
        )
      }
    },
    setItem: <K extends keyof T>(key: K, value: T[K], expireMs = 0) => {
      if (!isBrowser) {
        return
      }

      const typedValue: TypedLocalStorageValue<T[K]> = {
        expire: expireMs ? Date.now() + expireMs : 0,
        value,
      }

      localStorage.setItem(key as string, JSON.stringify(typedValue))

      const event = new CustomEvent(`local-storage-update:${key as string}`, {
        detail: value,
      })
      window.dispatchEvent(event)
    },
  }

  const useTypedLocalStorage = <
    K extends keyof T,
    D extends T[K] | undefined = undefined,
  >(
    key: K,
    defaultValue?: D
  ): LocalStorageHookReturn<T, K, D> => {
    const useStore = create<{
      value: T[K] | undefined
      setValue: (value: T[K] | undefined) => void
    }>((set) => ({
      setValue: (value) => set({ value }),
      value: typedLocalStorage.getItem(key) ?? defaultValue,
    }))

    const value = useStore((state) => state.value)
    const setValue = useStore((state) => state.setValue)

    const updateValue: LocalStorageSetterFn<T, K> = (newValue, expireMs) => {
      const prevValue = value
      const resolvedValue =
        typeof newValue === 'function' && newValue instanceof Function
          ? (newValue as (prev: T[K] | undefined) => T[K])(prevValue)
          : newValue

      typedLocalStorage.setItem(key, resolvedValue, expireMs)
      setValue(resolvedValue)
    }

    useEffect(() => {
      return typedLocalStorage.onUpdateItem(key, (newValue) => {
        setValue(newValue)
      })
    }, [key, setValue])

    // Return object with named properties instead of tuple
    return {
      data: value as LocalStorageHookReturn<T, K, D>['data'],
      setData: updateValue,
    }
  }

  return {
    typedLocalStorage,
    useTypedLocalStorage,
  }
}
