import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import type { MaybePromise } from '@repo/utils'
import { useBlocker } from '@tanstack/react-router'

export function useUnsavedChangesGuard({
  shouldBlockFn,
  onSave,
  onDiscard,
  disabled,
}: {
  shouldBlockFn: () => MaybePromise<boolean>
  onSave?: () => MaybePromise<void>
  onDiscard?: () => MaybePromise<void>
  disabled: boolean
}) {
  useBlocker({
    disabled,
    enableBeforeUnload: false,
    shouldBlockFn: async (next) => {
      const shouldBlockResult = await Promise.resolve(shouldBlockFn())

      if (!shouldBlockResult) {
        return false
      }

      const shouldBlock = await new Promise<boolean>((resolve) => {
        showAlertDialog({
          description:
            'Du hast ungespeicherte Änderungen. Möchtest du diese speichern?',
          onAbort: () => {
            resolve(true)
          },
          onConfirm: async () => {
            await Promise.resolve(onSave?.())
            resolve(false)
          },
          onDiscard: async () => {
            await Promise.resolve(onDiscard?.())
            resolve(false)
          },
          title: 'Änderungen speichern?',
        })
      })

      // if (IS_DEV) {
      //   return false
      // }

      return shouldBlock
    },
  })
}
