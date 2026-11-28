import { useHotkey } from '@tanstack/react-hotkeys'
import { type FC, type ReactNode, useState } from 'react'
import { tw } from '../lib/tw.js'
import { Button } from './button.js'
import { Panel } from './panel.js'

interface FormWrapperProps {
  children: ReactNode
  className?: string
}

const Root: FC<FormWrapperProps> = ({ children, className, ...props }) => {
  return (
    <Panel.Root
      data-slot="form-wrapper-root"
      className={tw('', className)}
      {...props}
    >
      {children}
    </Panel.Root>
  )
}

const Header: FC<{
  children?: ReactNode
  className?: string
  showBorder?: boolean
}> = ({ children, className, showBorder = false, ...props }) => {
  return (
    <Panel.Header
      data-slot="form-wrapper-root"
      className={tw(
        'border-b border-transparent p-4 transition-colors',
        'data-[scroll-position=bottom]:border-gray-200',
        'data-[scroll-position=middle]:border-gray-200',
        showBorder ? 'border-gray-200' : '',
        className
      )}
      {...props}
    >
      {children}
    </Panel.Header>
  )
}

const Content: FC<{
  children: ReactNode
  className?: string
  scrollable?: boolean
}> = ({ className, children, ...props }) => {
  return (
    <Panel.Content
      data-slot="form-wrapper-content"
      className={tw('space-y-4 pb-10', className)}
      {...props}
    >
      {children}
    </Panel.Content>
  )
}

export interface FooterProps {
  children?: ReactNode
  className?: string
  hasChanges: boolean
  onSave?: (close: boolean) => void
  onDiscard?: () => void
  showSaveAndClose?: boolean
  alwaysVisible?: boolean
}

const Footer: FC<FooterProps> = ({
  children,
  className,
  hasChanges,
  onSave,
  onDiscard,
  showSaveAndClose = true,
  alwaysVisible = false,
  ...props
}) => {
  const [isMounted, setIsMounted] = useState(hasChanges)

  // Derived state: mount immediately when hasChanges becomes true (React re-renders synchronously)
  if (hasChanges && !isMounted) {
    setIsMounted(true)
  }

  if (alwaysVisible && !isMounted) {
    setIsMounted(true)
  }

  useHotkey(
    'Control+S',
    () => {
      if (hasChanges) {
        onSave?.(false)
      }
    },
    {
      conflictBehavior: 'replace',
    }
  )

  if (!isMounted) {
    return null
  }

  return (
    <Panel.Footer
      data-slot="form-wrapper-footer"
      className={tw(
        'flex justify-end gap-2 border-t border-gray-200 p-4 transition-transform',
        'starting:translate-y-full',
        !hasChanges ? 'translate-y-full' : 'translate-y-0',
        className
      )}
      onTransitionEnd={() => {
        if (!hasChanges) {
          setIsMounted(false)
        }
      }}
      {...props}
    >
      {children}

      {hasChanges && (
        <Button variant="ghost" type="submit" onClick={onDiscard}>
          Verwerfen
        </Button>
      )}
      <Button variant="primary" type="submit" onClick={() => onSave?.(false)}>
        Speichern
      </Button>
      {showSaveAndClose && (
        <Button variant="primary" type="submit" onClick={() => onSave?.(true)}>
          Speichern & Schließen
        </Button>
      )}
    </Panel.Footer>
  )
}

export const FormWrapper = {
  Content,
  Footer,
  Header,
  Root,
}
