import type { FC, ReactNode } from 'react'
import type { IconType } from 'react-icons/lib'
import {
  PiCheckBold,
  PiExclamationMarkBold,
  PiLightbulbBold,
  PiX,
  PiXBold,
} from 'react-icons/pi'
import { Toaster as SonnerToaster, toast as sonnerToast } from 'sonner'
import { tw } from '../lib/tw.js'

export const Toaster = () => {
  // Radix portals are appended to body after this element, so we need a higher
  // z-index to ensure toasts render above dialogs, popovers, etc.
  return (
    <SonnerToaster
      position="bottom-right"
      style={
        { '--z-index': 9999, 'pointer-events': 'auto' } as React.CSSProperties
      }
    />
  )
}

interface ToastProps {
  id: string | number
  title: string
  description: ReactNode
  type: 'success' | 'warning' | 'error' | 'info'
  button?: {
    label: string
    onClick: () => void
  }
  onClose: (e: React.MouseEvent<HTMLButtonElement>) => void
}

const Icon: Record<ToastProps['type'], IconType> = {
  error: PiXBold,
  info: PiLightbulbBold,
  success: PiCheckBold,
  warning: PiExclamationMarkBold,
}

const Toast: FC<ToastProps> = ({
  title,
  description,
  button,
  id,
  type,
  onClose,
}) => {
  const IconComponent = Icon[type]

  return (
    <div className="flex w-full items-start gap-4 rounded-lg bg-gray-950 p-4 text-white shadow-lg md:max-w-90">
      <div className="flex justify-center">
        <div
          className={tw(
            type === 'success' && 'text-green-500',
            type === 'warning' && 'text-amber-500',
            type === 'error' && 'text-red-500',
            type === 'info' && 'text-sky-500'
          )}
        >
          <div
            className={tw(
              'rounded-full border p-0.5',
              type === 'success' && 'border-green-500/50',
              type === 'warning' && 'border-amber-500/50',
              type === 'error' && 'border-red-500/50',
              type === 'info' && 'border-brand-500/50'
            )}
          >
            <div
              className={tw(
                'rounded-full border p-0.5',
                type === 'success' && 'border-green-500/70',
                type === 'warning' && 'border-amber-500/70',
                type === 'error' && 'border-red-500/70',
                type === 'info' && 'border-brand-500/70'
              )}
            >
              <div
                className={tw(
                  'rounded-full border p-0.5',
                  type === 'success' && 'border-green-500',
                  type === 'warning' && 'border-amber-500',
                  type === 'error' && 'border-red-500',
                  type === 'info' && 'border-brand-500'
                )}
              >
                <IconComponent className="text-sm" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div>
        <div className="w-full">
          <h6 className="font-medium text-gray-100">{title}</h6>
          <div className="mt-1 text-gray-400">{description}</div>
        </div>
        <div className="ml-5 shrink-0 rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-hidden">
          {button && (
            <button
              type="button"
              className="rounded-sm bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-600 hover:bg-indigo-100"
              onClick={() => {
                button.onClick()
                sonnerToast.dismiss(id)
              }}
            >
              {button.label}
            </button>
          )}
        </div>
      </div>
      <div>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer text-gray-400 transition-colors hover:text-gray-200 focus:outline-none"
        >
          <PiX className="" />
        </button>
      </div>
    </div>
  )
}

interface ToastSettings {
  type: 'success' | 'warning' | 'error' | 'info'
  title: string
  description: ReactNode
  button?: {
    label: string
    onClick: () => void
  }
}

export const showToast = (toastProps: ToastSettings) => {
  return sonnerToast.custom(
    (id) => (
      <Toast
        id={id}
        title={toastProps.title}
        description={toastProps.description}
        button={toastProps.button}
        type={toastProps.type}
        onClose={() => {
          sonnerToast.dismiss(id)
        }}
      />
    ),
    {
      dismissible: true,
    }
  )
}
