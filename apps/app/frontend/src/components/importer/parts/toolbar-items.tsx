import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { type FC, useId } from 'react'
import { PiChecks, PiXCircle } from 'react-icons/pi'

export const ToggleShowMatches: FC<{
  isChecked: boolean
  onChange: (show: boolean) => void
}> = ({ isChecked, onChange }) => {
  const id = useId()
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-2 text-gray-700"
    >
      Matches zeigen
      <Switch
        id={id}
        value={isChecked}
        onChange={(value) => {
          onChange(value)
        }}
        colorMode="gray"
      />
    </label>
  )
}

export const SelectAllButton: FC<{
  onClick: () => void
}> = ({ onClick }) => {
  return (
    <IconButton
      label="alle auswählen"
      variant="border"
      size="sm"
      onClick={onClick}
    >
      <PiChecks />
    </IconButton>
  )
}

export const DeselectAllButton: FC<{
  onClick: () => void
}> = ({ onClick }) => {
  return (
    <IconButton
      label="alle abwählen"
      variant="border"
      size="sm"
      onClick={onClick}
    >
      <PiXCircle />
    </IconButton>
  )
}
