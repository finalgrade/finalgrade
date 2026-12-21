import { Dialog as RadixDialog } from 'radix-ui'
import {
  type ComponentPropsWithRef,
  type FC,
  useImperativeHandle,
  useRef,
} from 'react'
import { fixRadixAutoFocus } from '../../lib/fix-radix-autofocus.js'
import { PortalContainerProvider } from '../portal-container.jsx'

const Content: FC<ComponentPropsWithRef<typeof RadixDialog.Content>> = ({
  children,
  className,
  ref,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null)

  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(
    ref,
    () => containerRef.current,
    []
  )

  // prevent closing the dialog when clicking inside a toast
  // credits: https://github.com/shadcn-ui/ui/issues/3461
  const handleInteractOutside = (ev: Event) => {
    // Prevent dismissing the dialog when clicking on a toast
    const isToastItem = (ev.target as Element)?.closest('[data-sonner-toaster]')
    if (isToastItem) {
      ev.preventDefault()
    }
  }

  return (
    <PortalContainerProvider value={containerRef}>
      <RadixDialog.Content
        className={className}
        onOpenAutoFocus={(e) => fixRadixAutoFocus(e, containerRef.current)}
        onPointerDownOutside={handleInteractOutside}
        onInteractOutside={handleInteractOutside}
        ref={containerRef}
        {...props}
      >
        {children}
      </RadixDialog.Content>
    </PortalContainerProvider>
  )
}

export const Dialog = {
  Close: RadixDialog.Close,
  Content,
  Description: RadixDialog.Description,
  Overlay: RadixDialog.Overlay,
  Portal: RadixDialog.Portal,
  Root: RadixDialog.Root,
  Title: RadixDialog.Title,
  Trigger: RadixDialog.Trigger,
}
