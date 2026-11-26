import type { FC } from 'react'
import { tw } from '../../../lib/tw.js'

const Root: FC<{
  orientation?: 'vertical' | 'horizontal' | 'responsive'
  className?: string
  children?: React.ReactNode
}> = ({ className, orientation = 'responsive', ...props }) => {
  return (
    <div className="@container" data-slot="field-set-root">
      <fieldset
        className={tw(
          'group space-y-2 last:space-y-0',
          orientation === 'responsive' && '@lg:flex gap-4',
          orientation === 'horizontal' && 'flex gap-4',
          className
        )}
        data-orientation={orientation}
        {...props}
      />
    </div>
  )
}

const FieldDescription: FC<React.ComponentProps<'p'>> = ({
  className,
  ...props
}) => {
  return (
    <p
      data-slot="field-set-description"
      className={tw(
        'text-sm/normal font-normal text-gray-500 group-data-[orientation=horizontal]/field:text-balance',
        'last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5',
        '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-brand-400',
        className
      )}
      {...props}
    />
  )
}

const FieldTitle: FC<
  React.ComponentProps<'legend'> & { variant?: 'legend' | 'label' }
> = ({ className, variant = 'legend', ...props }) => {
  return (
    <legend
      data-slot="field-set-legend"
      data-variant={variant}
      className={tw(
        'mb-3 font-medium',
        'data-[variant=legend]:text-base',
        'data-[variant=label]:text-sm',
        className
      )}
      {...props}
    />
  )
}

const Content: FC<{
  className?: string
  children?: React.ReactNode
}> = ({ className, ...props }) => {
  return (
    <div
      data-slot="field-set-content"
      className="w-full space-y-4"
      {...props}
    />
  )
}

const Header: FC<{
  className?: string
  children?: React.ReactNode
}> = ({ className, ...props }) => {
  return (
    <div
      data-slot="field-set-header"
      className={tw(
        'w-full space-y-4 group-data-[orientation=vertical]:mb-6',
        className
      )}
      {...props}
    />
  )
}

const Group: FC<{
  className?: string
  children?: React.ReactNode
}> = ({ className, ...props }) => {
  return <div data-slot="field-set-group" className="flex gap-4" {...props} />
}

export const FieldSet = {
  Content,
  Description: FieldDescription,
  Group,
  Header,
  Root,
  Title: FieldTitle,
}
