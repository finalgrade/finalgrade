import { tw } from '@repo/ui/lib/tw.js'
import { Slot } from 'radix-ui'
import type { FC } from 'react'
import { ASSESSMENT_COLUMN_WIDTH_PX, ROW_HEIGHT_PX } from './const.js'
import { useTableStore } from './store.js'

export interface RowProps {
  className?: string
  children?: React.ReactNode
  asChild?: boolean
}

export const Row: FC<RowProps> = ({ className, children, asChild }) => {
  const Comp = asChild ? Slot.Root : 'div'

  return (
    <Comp
      className={tw('flex items-center', className)}
      style={{
        height: `${ROW_HEIGHT_PX}px`,
      }}
    >
      {children}
    </Comp>
  )
}

export interface AssessmentColProps {
  className?: string
  children?: React.ReactNode
  asChild?: boolean
  highlight?: boolean
  disabled?: boolean
}

export const AssessmentCol: FC<AssessmentColProps> = ({
  className,
  children,
  asChild,
  highlight,
  disabled,
}) => {
  const Comp = asChild ? Slot.Root : 'div'

  return (
    <Comp
      className={tw(
        'flex h-full shrink-0 items-center justify-center',
        disabled &&
          'bg-[repeating-linear-gradient(45deg,var(--color-gray-200)_0,var(--color-gray-200)_1px,transparent_0,transparent_50%)] bg-size-[10px_10px] bg-fixed',
        className
      )}
      style={{
        width: `${ASSESSMENT_COLUMN_WIDTH_PX}px`,
      }}
    >
      {children}
    </Comp>
  )
}

export const Cell: FC<{
  children?: React.ReactNode
  className?: string
}> = ({ children, className }) => {
  return <div className={tw('p-2', className)}>{children}</div>
}

export const HeadCell: FC<{
  children?: React.ReactNode
}> = ({ children }) => {
  return <Cell className={'font-medium'}>{children}</Cell>
}

export const CourseTableCenterHeaderScroller: FC<{
  children?: React.ReactNode
}> = ({ children }) => {
  const scrollLeft = useTableStore((state) => state.scrollLeft)

  return (
    <div
      style={{
        transform: `translateX(-${scrollLeft}px)`,
      }}
    >
      {children}
    </div>
  )
}
