import type { FC } from 'react'
import { PiCircleNotch } from 'react-icons/pi'
import { tw } from '../lib/tw.js'

export const Spinner: FC<{ className?: string }> = ({ className }) => {
  return (
    <PiCircleNotch
      className={tw('inline-block animate-spin', className)}
      aria-label="Loading"
    />
  )
}
