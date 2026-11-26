import { IconButton } from '@repo/ui/components/icon-button.js'
import type { FC } from 'react'
import { PiArrowClockwise, PiPlusBold, PiUploadSimple } from 'react-icons/pi'

export const ResetButton: FC<{
  onClick: () => void
  label?: string
  disabled?: boolean
}> = ({ label = 'zurücksetzen', ...props }) => {
  return (
    <IconButton variant="ghost" label={label} {...props}>
      <PiArrowClockwise />
    </IconButton>
  )
}

export const CreateButton: FC<{
  onClick: () => void
  entityTypeLabel: string
  disabled?: boolean
}> = ({ entityTypeLabel, ...props }) => {
  return (
    <IconButton
      variant="solid"
      colorMode="brand"
      label={`${entityTypeLabel} erstellen`}
      {...props}
    >
      <PiPlusBold />
    </IconButton>
  )
}

export const ImportButton: FC<{
  onClick: () => void
  entityTypeLabel: string
  disabled?: boolean
}> = ({ entityTypeLabel, ...props }) => {
  return (
    <IconButton
      colorMode="gray"
      variant="border"
      label={`${entityTypeLabel} importieren`}
      {...props}
    >
      <PiUploadSimple />
    </IconButton>
  )
}
