import { Button } from '@repo/ui/components/button.js'
import type { MaybePromise } from '@repo/utils'
import type { ReactNode } from 'react'
import { useFormContext } from './context.js'

export const SubmitButton = ({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode
  onClick: () => MaybePromise<void>
  disabled?: boolean
}) => {
  const form = useFormContext()

  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <Button
          variant="primary"
          onClick={onClick}
          disabled={disabled ?? isSubmitting}
        >
          {children}
        </Button>
      )}
    </form.Subscribe>
  )
}
