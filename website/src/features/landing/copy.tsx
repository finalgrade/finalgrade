import { Clipboard } from '@ark-ui/react'
import { tw } from '@repo/ui/lib/tw.js'
import type { FC } from 'react'
import { PiCheck, PiCopy } from 'react-icons/pi'

export const Copy: FC<{
  children?: string
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <Clipboard.Root>
      <Clipboard.Label />
      <Clipboard.Control>
        <Clipboard.Input className="hidden" value={children} />
        <Clipboard.Trigger
          className={tw(
            'cursor-pointer text-lg text-gray-500 transition-colors hover:text-gray-800 dark:text-gray-600 dark:hover:text-gray-400',
            className
          )}
        >
          <Clipboard.Indicator copied={<PiCheck />}>
            <PiCopy />
          </Clipboard.Indicator>
        </Clipboard.Trigger>
      </Clipboard.Control>
    </Clipboard.Root>
  )
}
