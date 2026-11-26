/** biome-ignore-all lint/suspicious/noArrayIndexKey: its fine here */
import { type FC, useMemo } from 'react'
import { PiArrowClockwise } from 'react-icons/pi'
import { tv, type VariantProps } from 'tailwind-variants'
import { tw } from '../../../lib/tw.js'
import { IconButton } from '../../icon-button.js'
import { Label } from './label.js'

const fieldVariants = tv({
  base: 'group/field flex items-start w-full gap-2 data-[invalid=true]:text-destructive',
  defaultVariants: {
    orientation: 'vertical',
  },
  variants: {
    orientation: {
      horizontal: [
        '@container flex-row items-center',
        '*:data-[slot=field-label]:flex-auto',
      ],
      responsive: [
        '@container flex-col [&>.sr-only]:w-auto *:data-[slot=field-input]:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:*:data-[slot=field-input]:w-auto',
        '@md/field-group:*:data-[slot=field-label]:flex-auto',
        '@md/field-group:items-start @md/field-group:[&>[role=checkbox],[role=radio]]:mt-px',
      ],
      vertical: [
        'flex-col [&>.sr-only]:w-auto *:data-[slot=field-input]:w-full',
      ],
    },
  },
})

const FieldRoot: FC<
  {
    className?: string
    children?: React.ReactNode
  } & VariantProps<typeof fieldVariants>
> = ({ className, orientation = 'vertical', ...props }) => {
  return (
    // biome-ignore lint/a11y/useSemanticElements: this is not a fieldset
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={tw(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

function FieldContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-content"
      className={tw(
        'group/field-content flex flex-1 flex-col gap-1 leading-snug',
        className
      )}
      {...props}
    />
  )
}

const ResetButton: FC<{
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

export interface FieldInputProps {
  canReset?: boolean
  onReset?: () => void
  resetDisabled?: boolean
}

const FieldInput: FC<FieldInputProps & React.ComponentProps<'div'>> = ({
  className,
  children,
  canReset,
  onReset,
  resetDisabled,
  ...props
}) => {
  return (
    <div
      data-slot="field-input"
      className={tw(
        'flex group-data-[orientation=vertical]/field:w-full',
        className
      )}
      {...props}
    >
      {canReset && onReset ? (
        <div className="flex w-full items-center gap-2">
          <div className="flex w-full">{children}</div>
          <ResetButton disabled={resetDisabled} onClick={onReset} />
        </div>
      ) : (
        children
      )}
    </div>
  )
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={tw(
        'group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50',
        'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border *:data-[slot=field]:p-4',
        'has-data-[state=checked]:border-brand-400 has-data-[state=checked]:bg-brand-100 dark:has-data-[state=checked]:bg-brand-200',
        className
      )}
      {...props}
    />
  )
}

function FieldTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-label"
      className={tw(
        'flex w-fit items-center gap-2 text-sm/snug font-medium group-data-[disabled=true]/field:opacity-50',
        className
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="field-description"
      className={tw(
        'group-has-data-[[orientation=horizontal]]/field:text-balance text-sm/normal font-normal text-gray-500',
        'last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5',
        '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-brand-400',
        className
      )}
      {...props}
    />
  )
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<'div'> & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const content = useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ]

    if (uniqueErrors?.length === 1) {
      return uniqueErrors[0]?.message
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map(
          (error, index) =>
            error?.message && (
              <li key={`${error.message} ${index}`}>{error.message}</li>
            )
        )}
      </ul>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={tw('text-sm font-normal', className)}
      {...props}
    >
      {content}
    </div>
  )
}

export const Field = {
  Content: FieldContent,
  Description: FieldDescription,
  Error: FieldError,
  Input: FieldInput,
  Label: FieldLabel,
  Root: FieldRoot,
  Title: FieldTitle,
}
