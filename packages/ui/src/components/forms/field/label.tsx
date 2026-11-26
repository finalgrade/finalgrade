import { Label as LabelPrimitive } from 'radix-ui'
import { tw } from '../../../lib/tw.js'

export const Label: React.FC<LabelPrimitive.LabelProps> = ({
  className,
  ...props
}) => {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={tw(
        'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}
