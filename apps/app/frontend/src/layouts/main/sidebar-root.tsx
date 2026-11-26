import { IconButton } from '@repo/ui/components/icon-button.js'
import { Panel } from '@repo/ui/components/panel.jsx'
import { Tooltip } from '@repo/ui/components/tooltip.js'
import { fixRadixAutoFocus } from '@repo/ui/lib/fix-radix-autofocus.js'
import { tw } from '@repo/ui/lib/tw.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { createLink, type LinkComponent } from '@tanstack/react-router'
import { Dialog } from 'radix-ui'
import { createContext, type FC, type ReactNode, use, useEffect } from 'react'
import { PiCaretUpDown, PiSidebarSimple, PiX } from 'react-icons/pi'
import { tv } from 'tailwind-variants'
import {
  SESSION_PREFERENCES_ID,
  updateSessionPreferences,
  userSessionPreferencesCollection,
} from '@/api/db/session-preferences.js'
import { IS_DEV } from '@/constants/is-dev.js'
import { router } from '@/router.js'

export const useIsSidebarState = (): {
  isSidebarCollapsed: boolean
  isSidebarOpen: boolean
} => {
  const { data: sessionPreferences } = useLiveQuery((q) =>
    q
      .from({ sn: userSessionPreferencesCollection })
      .where(({ sn }) => eq(sn.id, SESSION_PREFERENCES_ID))
      .findOne()
      .select(({ sn }) => ({
        isSidebarCollapsed: sn.isSidebarCollapsed,
        isSidebarOpen: sn.isSidebarOpen,
      }))
  )
  const isSidebarCollapsed = sessionPreferences?.isSidebarCollapsed ?? false
  const isSidebarOpen = sessionPreferences?.isSidebarOpen ?? false

  return {
    isSidebarCollapsed: isSidebarOpen ? false : isSidebarCollapsed,
    isSidebarOpen,
  }
}

const SidebarContext = createContext<{
  isDialog: boolean
}>({
  isDialog: false,
})

const useSidebarContext = () => {
  return use(SidebarContext)
}

const SidebarInner: FC<{ children: ReactNode }> = ({ children }) => {
  const { isSidebarCollapsed } = useIsSidebarState()

  return (
    <>
      <Panel.Root className={tw('h-full border-r border-gray-200')}>
        {children}
      </Panel.Root>
      {isSidebarCollapsed && (
        <IconButton
          label="ausklappen"
          onClick={() => {
            updateSessionPreferences((prev) => ({
              ...prev,
              isSidebarCollapsed: !prev.isSidebarCollapsed,
            }))
          }}
          className="absolute top-10 left-12 z-10 rounded-full border border-gray-200 bg-white p-2 text-sm"
        >
          <PiCaretUpDown className="rotate-90" />
        </IconButton>
      )}
    </>
  )
}

const Root: FC<{ children: ReactNode }> = ({ children }) => {
  const { isSidebarOpen, isSidebarCollapsed } = useIsSidebarState()

  useEffect(() => {
    // close sidebar on page load
    return router.subscribe('onBeforeNavigate', () => {
      if (isSidebarOpen) {
        updateSessionPreferences((prev) => ({
          ...prev,
          isSidebarOpen: false,
        }))
      }
    })
  }, [isSidebarOpen])

  return (
    <Dialog.Root
      open={isSidebarOpen}
      onOpenChange={(open) => {
        updateSessionPreferences((prev) => ({
          ...prev,
          isSidebarOpen: open,
        }))
      }}
    >
      <Dialog.Overlay className="fixed inset-0 z-20 bg-black/80 will-change-transform data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in md:hidden" />
      <Dialog.Content
        onOpenAutoFocus={fixRadixAutoFocus}
        className="fixed inset-y-0 left-0 z-30 h-full w-xs max-w-[80vw] bg-white will-change-transform data-[state=closed]:animate-slide-out-left data-[state=open]:animate-slide-in-left md:hidden"
      >
        <Dialog.Title className="sr-only">Sidebar</Dialog.Title>
        <Dialog.Description className="sr-only">
          Enthält die Navigation der App
        </Dialog.Description>
        <SidebarContext
          value={{
            isDialog: true,
          }}
        >
          <SidebarInner>{children}</SidebarInner>
        </SidebarContext>
      </Dialog.Content>
      <div
        className={tw(
          'relative hidden md:block',
          !isSidebarCollapsed && 'max-w-65'
        )}
      >
        <SidebarContext
          value={{
            isDialog: false,
          }}
        >
          <SidebarInner>{children}</SidebarInner>
        </SidebarContext>
      </div>
    </Dialog.Root>
  )
}

const Header: FC<{ children?: ReactNode }> = ({ children }) => {
  const { isSidebarCollapsed } = useIsSidebarState()
  const { isDialog } = useSidebarContext()

  return (
    <Panel.Header
      className={tw(
        'flex h-20 items-center bg-white px-4 py-2',
        'border-b border-transparent',
        'data-[scroll-position=bottom]:border-gray-200',
        'data-[scroll-position=middle]:border-gray-200',
        !isSidebarCollapsed ? 'gap-3 justify-between' : 'justify-center'
      )}
    >
      {children}
      {!isSidebarCollapsed && !isDialog && (
        <IconButton
          label="einklappen"
          onClick={() => {
            updateSessionPreferences((prev) => ({
              ...prev,
              isSidebarCollapsed: !prev.isSidebarCollapsed,
            }))
          }}
        >
          <PiSidebarSimple />
        </IconButton>
      )}
      {isDialog && (
        <Dialog.Close asChild>
          <IconButton
            label="schließen"
            onClick={() => {
              updateSessionPreferences(() => ({
                isSidebarOpen: false,
              }))
            }}
          >
            <PiX />
          </IconButton>
        </Dialog.Close>
      )}
    </Panel.Header>
  )
}

const Footer: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <Panel.Footer className={tw('space-y-2 bg-white', IS_DEV && 'pb-10')}>
      {children}
    </Panel.Footer>
  )
}

const Main: FC<{ children: ReactNode }> = ({ children }) => {
  return <Panel.Content className="p-0">{children}</Panel.Content>
}

const Content: FC<{ children: ReactNode }> = ({ children }) => {
  return <div className="px-2">{children}</div>
}

const Section: FC<{ children: ReactNode }> = ({ children }) => {
  return <section className="mb-6 space-y-2">{children}</section>
}

const SectionTitle: FC<{ children: ReactNode }> = ({ children }) => {
  const { isSidebarCollapsed } = useIsSidebarState()

  return (
    <>
      <h2
        className={tw(
          'px-2 font-medium text-gray-500',
          isSidebarCollapsed && 'sr-only'
        )}
      >
        {children}
      </h2>
      {isSidebarCollapsed && <div className="h-px w-full bg-gray-300" />}
    </>
  )
}

const Nav: FC<{ children: ReactNode }> = ({ children }) => {
  const { isSidebarCollapsed } = useIsSidebarState()

  return (
    <ul
      className={tw(
        'space-y-1',
        isSidebarCollapsed && 'flex flex-col items-center '
      )}
    >
      {children}
    </ul>
  )
}

const linkStyles = tv({
  base: tw(
    'flex w-full cursor-pointer items-center rounded-md p-2 text-left transition-colors hover:bg-gray-100 data-[status=active]:bg-brand-100 data-[status=active]:text-brand-700'
  ),
  defaultVariants: {
    variant: 'collapsed',
  },
  variants: {
    variant: {
      collapsed: 'size-10 justify-center',
      uncollapsed: 'gap-3',
    },
  },
})

interface SidebarLinkProps {
  label: string
  icon: ReactNode
}

const BasicLinkComponent: FC<SidebarLinkProps> = ({
  label,
  icon,
  ...props
}) => {
  const { isSidebarCollapsed } = useIsSidebarState()

  return (
    <a
      {...props}
      className={linkStyles({
        variant: isSidebarCollapsed ? 'collapsed' : 'uncollapsed',
      })}
    >
      <LinkIcon>{icon}</LinkIcon>
      <LinkContent>{label}</LinkContent>
    </a>
  )
}

const CreatedLinkComponent = createLink(BasicLinkComponent)

const ToolTipWrap: FC<{
  children: ReactNode
  label: string
  enabled: boolean
}> = ({ children, label, enabled }) => {
  if (!enabled) {
    return <>{children}</>
  }

  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Content>{label}</Tooltip.Content>
    </Tooltip.Root>
  )
}

const SidebarLink: LinkComponent<typeof BasicLinkComponent> = (props) => {
  const { isSidebarCollapsed } = useIsSidebarState()
  return (
    <li className="">
      <ToolTipWrap label={props.label} enabled={isSidebarCollapsed}>
        <CreatedLinkComponent
          activeOptions={{ includeSearch: false }}
          {...props}
        />
      </ToolTipWrap>
    </li>
  )
}

const LinkIcon: FC<{ children: ReactNode }> = ({ children }) => {
  return <span className="text-xl">{children}</span>
}

const LinkContent: FC<{ children: ReactNode }> = ({ children }) => {
  const { isSidebarCollapsed } = useIsSidebarState()

  if (isSidebarCollapsed) {
    return null
  }

  return <span className="w-full flex-1">{children}</span>
}

const Button: FC<{
  onClick: () => void
  label: string
  icon: ReactNode
  className?: string
}> = ({ onClick, label, icon, className, ...props }) => {
  const { isSidebarCollapsed } = useIsSidebarState()

  return (
    <ToolTipWrap label={label} enabled={isSidebarCollapsed}>
      <button
        type="button"
        onClick={onClick}
        className={tw(
          linkStyles({
            variant: isSidebarCollapsed ? 'collapsed' : 'uncollapsed',
          }),
          className
        )}
        {...props}
      >
        <LinkIcon>{icon}</LinkIcon>
        <LinkContent>{label}</LinkContent>
      </button>
    </ToolTipWrap>
  )
}

const OnlyVisibleWhenExpanded: FC<{ children: ReactNode }> = ({ children }) => {
  const { isSidebarCollapsed } = useIsSidebarState()

  if (isSidebarCollapsed) {
    return null
  }

  return <>{children}</>
}

const Divider: FC = () => {
  return <div className="my-2 h-px w-full bg-gray-200" />
}

export const Sidebar = {
  Button,
  Content,
  Divider,
  Footer,
  Header,
  Link: SidebarLink,
  Main,
  Nav,
  OnlyVisibleWhenExpanded,
  Root,
  Section,
  SectionTitle,
}
