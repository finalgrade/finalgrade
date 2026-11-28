import { type AnyFormApi, useSelector } from '@tanstack/react-form'
import { Tabs } from 'radix-ui'
import {
  createContext,
  type FC,
  type ReactNode,
  type RefObject,
  use,
  useCallback,
  useEffect,
  useRef,
} from 'react'
import { PiX } from 'react-icons/pi'
import { fixRadixAutoFocus } from '../lib/fix-radix-autofocus.js'
import { tw } from '../lib/tw.js'
import { showAlertDialog } from './alert-dialog/index.js'
import { Dialog } from './dialog/dialog-base.js'
import { FormWrapper } from './form-wrapper.js'
import { IconButton } from './icon-button.js'

export interface SheetState {
  isOpen: boolean
  tabId: string | null
}

type NavigationGuard = (next: SheetState) => Promise<boolean> | boolean

type SheetContextValue = {
  state: SheetState
  setState: (fn: (prev: SheetState) => Partial<SheetState>) => void
  navigationGuards: RefObject<Set<NavigationGuard>>
}

const SheetContext = createContext<SheetContextValue | null>(null)

const useSheetContext = () => {
  const ctx = use(SheetContext)
  if (!ctx) {
    throw new Error('Sheet components must be used inside <Sheet>')
  }
  return ctx
}

interface SheetDialogProps {
  children: ReactNode
  className?: string
  state: SheetState
  onChangeState: (next: SheetState) => void
  size?: 'default' | 'lg'
}

const Root: FC<SheetDialogProps> = ({
  children,
  className,
  state,
  onChangeState,
  size = 'default',
  ...props
}) => {
  const navigationGuardsSetRef = useRef<Set<NavigationGuard>>(new Set())

  const setState = async (fn: (prev: SheetState) => Partial<SheetState>) => {
    const partial = fn(state)

    const nextState = { ...state, ...partial }
    const isTabChange = nextState.tabId !== state.tabId
    const isClosing = state.isOpen && !nextState.isOpen

    const navigationGuards = Array.from(navigationGuardsSetRef.current)

    if (isTabChange || isClosing) {
      const results = await Promise.all(
        navigationGuards.map((guard) => guard(nextState))
      )
      const allConfirmed = results.every((res) => res === true)

      if (!allConfirmed) {
        return
      }
    }

    onChangeState(nextState)
  }

  return (
    <SheetContext
      value={{
        navigationGuards: navigationGuardsSetRef,
        setState,
        state,
      }}
    >
      <Dialog.Root
        modal={true}
        open={state.isOpen}
        onOpenChange={(open) => {
          setState(() => ({ isOpen: open }))
        }}
        {...props}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-30 bg-black/70 will-change-transform data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
          <Dialog.Content
            onOpenAutoFocus={fixRadixAutoFocus}
            className={tw(
              'fixed inset-y-0 right-0 z-30 h-full max-w-[90vw] overflow-hidden rounded-l-lg bg-white outline-0 will-change-transform data-[state=closed]:animate-slide-out-right data-[state=open]:animate-slide-in-right data-[state=open]:shadow-[8px_0px_0px_rgba(0,0,0,0.5)]',
              size === 'default' ? 'w-xl' : 'w-5xl'
            )}
          >
            <Tabs.Root
              value={state.tabId ?? undefined}
              onValueChange={(nextTabId) => {
                setState(() => ({ tabId: nextTabId }))
              }}
              asChild
            >
              <FormWrapper.Root>{children}</FormWrapper.Root>
            </Tabs.Root>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </SheetContext>
  )
}

const TabHeader: FC<{
  children?: ReactNode
  className?: string
}> = ({ ...props }) => {
  return (
    <FormWrapper.Header
      className="p-0 data-[scroll-position=bottom]:border-0 data-[scroll-position=middle]:border-0"
      {...props}
    />
  )
}

const TabBody: FC<{
  children: ReactNode
  className?: string
}> = ({ ...props }) => {
  return <FormWrapper.Content className="py-4" {...props} />
}

export interface TabFooterProps {
  children?: ReactNode
  className?: string
  form: AnyFormApi
  alwaysVisible?: boolean
}

const TabFooter: FC<TabFooterProps> = ({
  children,
  form,
  className,
  alwaysVisible = false,
  ...props
}) => {
  const { setState } = useSheetContext()

  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)

  const hasChangesRef = useRef(hasChanges)
  useEffect(() => {
    hasChangesRef.current = hasChanges
  }, [hasChanges])

  const handleSave = useCallback(
    async (close: boolean) => {
      await form.handleSubmit()
      form.reset()
      if (close) {
        setState(() => ({ isOpen: false }))
      }
    },
    [form, setState]
  )

  const handleDiscard = useCallback(() => {
    form.reset()
  }, [form])

  const navigationGuard = useCallback(
    async (next: SheetState) => {
      if (!hasChangesRef.current) {
        return true
      }

      const canNavigate = await new Promise<boolean>((resolve) => {
        showAlertDialog({
          description:
            'Du hast ungespeicherte Änderungen. Möchtest du diese speichern oder verwerfen?',
          onAbort: () => {
            resolve(false)
          },
          onConfirm: () => {
            handleSave(false)
            resolve(true)
          },
          onDiscard: () => {
            handleDiscard()
            resolve(true)
          },
          title: 'Änderungen speichern oder verwerfen?',
        })
      })

      return canNavigate
    },
    [handleSave, handleDiscard]
  )

  useNavigationGuard(navigationGuard)

  const isVisible = alwaysVisible || hasChanges

  return (
    <FormWrapper.Footer
      className={tw(
        'flex justify-end gap-4 border-t border-gray-300 p-4 transition-transform',
        isVisible ? 'translate-y-0' : 'translate-y-full'
      )}
      hasChanges={hasChanges}
      onDiscard={handleDiscard}
      onSave={handleSave}
      alwaysVisible={alwaysVisible}
      {...props}
    >
      {children}
    </FormWrapper.Footer>
  )
}

const useNavigationGuard = (fn: NavigationGuard) => {
  const { navigationGuards } = useSheetContext()

  useEffect(() => {
    navigationGuards.current.add(fn)
    return () => {
      navigationGuards.current.delete(fn)
    }
  }, [fn, navigationGuards])
}

const Tab: FC<{
  children: ReactNode
  className?: string
  value: string
  title: string
  description: string
}> = ({ children, value, className, title, description, ...props }) => {
  return (
    <Tabs.Content
      value={value}
      className={tw('flex-1 overflow-hidden', className)}
      {...props}
    >
      <Dialog.Title className="sr-only">{title}</Dialog.Title>
      <Dialog.Description className="sr-only">{description}</Dialog.Description>
      <div className="flex h-full flex-1 flex-col">{children}</div>
    </Tabs.Content>
  )
}

const TabList: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <Tabs.List
      className={tw(
        'flex w-full items-center border-b border-gray-200 px-4',
        className
      )}
      {...props}
    >
      {children}
    </Tabs.List>
  )
}

const TabsItems: FC<{
  children: ReactNode
}> = ({ children, ...props }) => {
  return children
}

const Title: FC<{
  children?: ReactNode
  className?: string
  title: string
}> = ({ children, className, title, ...props }) => {
  return (
    <div
      className={tw('flex items-center justify-between p-4 pb-2', className)}
      {...props}
    >
      <h2 className="text-xl">{title}</h2>
      <div className="flex gap-1">
        {children}
        <Dialog.Close asChild>
          <IconButton label="Schließen">
            <PiX />
          </IconButton>
        </Dialog.Close>
      </div>
    </div>
  )
}

const TabTrigger: FC<{
  children: ReactNode
  className?: string
  value: string
}> = ({ children, className, ...props }) => {
  return (
    <Tabs.Trigger
      className={tw(
        'translate-y-px border-b border-b-transparent p-2 font-medium data-[state=active]:border-b-brand-600 data-[state=inactive]:cursor-pointer data-[state=inactive]:text-gray-500 data-[state=inactive]:hover:text-brand-500',
        className
      )}
      {...props}
    >
      {children}
    </Tabs.Trigger>
  )
}

export const Sheet = {
  Body: TabBody,
  Footer: TabFooter,
  Header: TabHeader,
  Root,
  Tab,
  TabList,
  Tabs: TabsItems,
  TabTrigger,
  Title,
}
