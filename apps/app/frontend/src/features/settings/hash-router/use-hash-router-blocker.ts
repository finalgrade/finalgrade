/* eslint-disable react-hooks/refs */
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import type { MaybePromise } from '@repo/utils'
import { useEffect, useRef } from 'react'
import type { HashRouterStore } from './store.js'

export const useHashRouterBlocker = <T extends string>(
  store: HashRouterStore<T>,
  {
    shouldBlockFn,
    onSave,
    onDiscard,
    disabled = false,
  }: {
    shouldBlockFn: () => MaybePromise<boolean>
    onSave?: () => MaybePromise<void>
    onDiscard?: () => MaybePromise<void>
    disabled?: boolean
  }
) => {
  const shouldBlockFnRef = useRef(shouldBlockFn)
  const onSaveRef = useRef(onSave)
  const onDiscardRef = useRef(onDiscard)

  // Keep refs current on every render without triggering the effect
  shouldBlockFnRef.current = shouldBlockFn
  onSaveRef.current = onSave
  onDiscardRef.current = onDiscard

  useEffect(() => {
    if (disabled) {
      return
    }

    const blocker = async (): Promise<boolean> => {
      const shouldBlock = await Promise.resolve(shouldBlockFnRef.current())

      if (!shouldBlock) {
        return true
      }

      return new Promise<boolean>((resolve) => {
        showAlertDialog({
          description:
            'Du hast ungespeicherte Änderungen. Möchtest du diese speichern?',
          onAbort: () => {
            resolve(false)
          },
          onConfirm: async () => {
            await Promise.resolve(onSaveRef.current?.())
            resolve(true)
          },
          onDiscard: async () => {
            await Promise.resolve(onDiscardRef.current?.())
            resolve(true)
          },
          title: 'Änderungen speichern?',
        })
      })
    }

    store.getState().registerBlocker(blocker)
    return () => {
      store.getState().unregisterBlocker()
    }
  }, [disabled, store])
}
