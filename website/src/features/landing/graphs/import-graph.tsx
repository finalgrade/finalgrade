import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'
import { appName } from '@/lib/shared.js'
import { Arrows } from './arrows.js'

const Node: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={tw(
        'flex items-center justify-center rounded-lg bg-gray-800 p-2 text-xs tracking-wider text-gray-100',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export const ImportGraph = () => {
  return (
    <Arrows.Container>
      <div className="w-full max-w-100 space-y-10">
        <div className="flex items-start justify-around gap-4 space-y-6">
          <Arrows.Node id="import-xml" targetIds={['import-finale-node']}>
            <Node>.xml</Node>
          </Arrows.Node>
          <Arrows.Node id="import-json" targetIds={['import-finale-node']}>
            <Node>.json</Node>
          </Arrows.Node>
          <Arrows.Node id="import-csv" targetIds={['import-finale-node']}>
            <Node>.csv</Node>
          </Arrows.Node>
        </div>

        <Arrows.Node id="import-finale-node">
          <div className="rounded-lg bg-brand-600 p-2 text-center text-sm font-medium">
            {appName}
          </div>
        </Arrows.Node>
      </div>
    </Arrows.Container>
  )
}
