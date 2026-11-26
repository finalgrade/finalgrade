import type { Dialog as DialogBaseType } from 'radix-ui'
import type { FC, ReactNode } from 'react'
import { PiX } from 'react-icons/pi'
import { tw } from '../../lib/tw.js'
import { IconButton } from '../icon-button.js'
import { Dialog as DialogBase } from './dialog-base.js'

const Root: FC<{
  children: ReactNode
  isOpen?: boolean
  onOpenChange?: (open: boolean) => void
}> = ({ children, isOpen: open, onOpenChange, ...props }) => {
  return (
    <DialogBase.Root open={open} onOpenChange={onOpenChange} modal {...props}>
      {children}
    </DialogBase.Root>
  )
}

const Trigger = DialogBase.Trigger

const Portal = DialogBase.Portal

const Overlay: FC<{ children?: ReactNode; className?: string }> = ({
  className,
  ...props
}) => {
  return (
    <DialogBase.Portal>
      <DialogBase.Overlay
        className={tw(
          'fixed inset-0 z-10 flex scrollbar-thin items-start justify-center overflow-y-auto bg-black/70 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in',
          className
        )}
        {...props}
      />
    </DialogBase.Portal>
  )
}

const Content: FC<
  DialogBaseType.DialogContentProps & {
    size?: 'default' | 'small' | 'full' | 'large'
  }
> = ({ children, className, size = 'default', ...props }) => {
  return (
    <DialogBase.Content
      className={tw(
        'relative z-30 my-auto flex flex-col rounded-lg border border-gray-300 bg-white shadow-2xl will-change-[transform,opacity] focus:outline-none data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in',
        size === 'default' && 'w-[80vw] xl:w-xl 2xl:w-2xl',
        size === 'small' && 'max-w-sm',
        size === 'large' && 'max-w-[95vw] w-5xl h-[95vh] max-h-[95vh]',
        size === 'full' && 'w-[95vw] h-[95vh] max-h-[95vh] max-w-400',
        className
      )}
      {...props}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {children}
      </div>
    </DialogBase.Content>
  )
}

const Title: FC<DialogBaseType.DialogTitleProps> = ({ children, ...props }) => {
  return <DialogBase.Title {...props}>{children}</DialogBase.Title>
}

const Description = DialogBase.Description
const Close: FC<DialogBaseType.DialogCloseProps> = ({ children, ...props }) => {
  return (
    <DialogBase.Close asChild {...props}>
      <IconButton label="schließen">
        <PiX />
      </IconButton>
    </DialogBase.Close>
  )
}

export const Dialog = {
  Close,
  Content,
  Description,
  Overlay,
  Portal,
  Root,
  Title,
  Trigger,
}
