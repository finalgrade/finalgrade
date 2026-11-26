import { Slot } from 'radix-ui'
import { createContext, type FC, type ReactNode, use } from 'react'
import { tw } from '../lib/tw.js'

interface BreactCrumbsContext {
  icon?: ReactNode
}

const Context = createContext<BreactCrumbsContext>({})

const useBreadcrumbsContext = (): BreactCrumbsContext => {
  const context = use(Context)

  if (!context) {
    throw new Error(
      'Breadcrumbs components must be used within a Breadcrumbs.Root'
    )
  }

  return context
}

const Root: FC<{
  children: React.ReactNode
  className?: string
  asChild?: boolean
  icon?: ReactNode
}> = ({ children, className, asChild, icon }) => {
  const Comp = asChild ? Slot.Root : 'ol'

  return (
    <Context value={{ icon }}>
      <Comp className={tw('flex items-center gap-1', className)}>
        {children}
      </Comp>
    </Context>
  )
}

const Item: FC<{
  children: React.ReactNode
  className?: string
  asChild?: boolean
}> = ({ children, className, asChild }) => {
  const Comp = asChild ? Slot.Root : 'li'

  return (
    <Comp className={tw('flex items-center gap-3', className)}>{children}</Comp>
  )
}

const Icon: FC<{
  children?: React.ReactNode
  className?: string
  asChild?: boolean
}> = ({ children, className, asChild }) => {
  const { icon } = useBreadcrumbsContext()

  const Comp = asChild ? Slot.Root : 'div'

  return (
    <Comp className={tw('text-gray-400', className)}>{icon || children}</Comp>
  )
}

const ItemText: FC<{
  children: React.ReactNode
  className?: string
  asChild?: boolean
}> = ({ children, className, asChild }) => {
  const Comp = asChild ? Slot.Root : 'span'

  return (
    <Comp
      className={tw(
        'flex items-center font-medium text-nowrap select-none',
        className
      )}
    >
      {children}
    </Comp>
  )
}

const ItemButton: FC<{
  children: React.ReactNode
  className?: string
  asChild?: boolean
  onClick?: () => void
}> = ({ children, className, asChild, ...props }) => {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      className={tw(
        'flex cursor-pointer items-center text-left text-nowrap text-gray-500 outline-0 transition-colors select-none hover:text-gray-800',
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}

export const Breadcrumbs = {
  Icon,
  Item,
  ItemButton,
  ItemText,
  Root,
}
