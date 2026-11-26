import type React from 'react'
import { tw } from '../lib/tw.js'

const Root: React.FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className }) => {
  return <dl className={tw('space-y-2', className)}>{children}</dl>
}

const Item: React.FC<{
  term: React.ReactNode
  description: React.ReactNode
}> = ({ term, description }) => {
  return (
    <div className="flex items-center gap-2 text-sm">
      <dt className="w-28 shrink-0 text-gray-500">{term}</dt>
      <dd className="text-gray-900">{description}</dd>
    </div>
  )
}

export const DefinitionList = {
  Item,
  Root,
}
