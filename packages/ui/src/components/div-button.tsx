/** biome-ignore-all lint/a11y/useSemanticElements: this is a div button fallback */
import type React from 'react'
import type { ReactNode } from 'react'

export const DivButton = ({
  children,
  onClick,
  disabled = false,
  className = '',
  ...props
}: {
  className?: string
  children: ReactNode
  onClick?: React.MouseEventHandler<HTMLDivElement>
  onMouseDown?: React.MouseEventHandler<HTMLDivElement>
  onMouseUp?: React.MouseEventHandler<HTMLDivElement>
  onPointerDown?: React.PointerEventHandler<HTMLDivElement>
  onPointerUp?: React.PointerEventHandler<HTMLDivElement>
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>
  onKeyUp?: React.KeyboardEventHandler<HTMLDivElement>
  onFocus?: React.FocusEventHandler<HTMLDivElement>
  onBlur?: React.FocusEventHandler<HTMLDivElement>
  disabled?: boolean
}) => {
  const toggleBtn = (e) => {
    onClick?.(e)
  }

  return (
    <div
      role="button"
      aria-pressed="false"
      aria-disabled={disabled}
      className={className}
      onClick={(e) => {
        toggleBtn(e)
      }}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter' || e.key === 'Spacebar') {
          toggleBtn(e)
        }
      }}
      {...props}
    >
      {children}
    </div>
  )
}
