import { IconButton } from '@repo/ui/components/icon-button.js'
import { Toggle as RadixToggle } from 'radix-ui'
import type { FC } from 'react'
import {
  PiArrowCounterClockwise,
  PiBookOpenText,
  PiMinus,
  PiPlus,
} from 'react-icons/pi'

export const DocumentViewToolbar: FC<{
  pagesPerRow: number
  onPagesPerRowToggle: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}> = ({ pagesPerRow, onPagesPerRowToggle, onZoomIn, onZoomOut, onReset }) => (
  <div className="flex flex-col items-center justify-between overflow-hidden rounded-lg bg-white shadow-md">
    <RadixToggle.Root
      className="flex cursor-pointer items-center justify-center p-2 transition-colors hover:text-brand-500 disabled:cursor-default data-[state=on]:text-brand-500"
      pressed={pagesPerRow > 1}
      onPressedChange={onPagesPerRowToggle}
    >
      <PiBookOpenText />
    </RadixToggle.Root>
    <IconButton variant="hover" label="Zoom in" onClick={onZoomIn}>
      <PiPlus />
    </IconButton>
    <IconButton variant="hover" label="Zoom out" onClick={onZoomOut}>
      <PiMinus />
    </IconButton>
    <IconButton variant="hover" label="Reset zoom" onClick={onReset}>
      <PiArrowCounterClockwise />
    </IconButton>
  </div>
)
