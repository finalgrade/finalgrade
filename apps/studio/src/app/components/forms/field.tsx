import type { FC } from 'react'

export const Field: FC<{
  label: string
  id: string
  description?: string
  children?: React.ReactNode
  orientation?: 'horizontal' | 'vertical'
}> = ({ label, id, description, children, orientation = 'vertical' }) => {
  return (
    <div className="space-y-2">
      <div
        className={
          orientation === 'horizontal'
            ? 'flex items-center justify-between space-x-4'
            : 'space-y-1'
        }
      >
        <div className="">
          <label
            htmlFor={id}
            className="block text-sm font-medium text-gray-700"
          >
            {label}
          </label>
        </div>
        <div className="flex items-center justify-between gap-2">
          {children}
        </div>
      </div>
      {description && <p className="text-sm text-gray-500">{description}</p>}
    </div>
  )
}
