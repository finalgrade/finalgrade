import { Tooltip } from '@repo/ui/components/tooltip.js'
import { tw } from '@repo/ui/lib/tw.js'
import type { Table } from '@tanstack/react-table'
import { PiX } from 'react-icons/pi'
import type { DataTableFeatures } from '../../table.jsx'
import { BulkActionBarContext } from '../context.js'
import { ITEM_CLASSNAME, WRAPPER_CLASSNAME } from '../shared.js'
import type { TableData } from '../types.js'
import { BulkActionBarButton } from './button.js'

export interface BulkActionRootProps<TData extends TableData> {
  table: Table<DataTableFeatures, TData>
  selectedRows: TData[]
  className?: string
  children?: React.ReactNode
}

export const BulkActionBarRoot = <TData extends TableData>(
  props: BulkActionRootProps<TData>
) => {
  const isVisible = props.selectedRows.length > 0

  if (!isVisible) {
    return null
  }

  const itemCount = props.table.getCoreRowModel().rows.length

  return (
    <BulkActionBarContext value={props}>
      <div
        className={tw(
          WRAPPER_CLASSNAME,
          'flex items-center gap-0',

          props.className
        )}
      >
        <div className={ITEM_CLASSNAME}>
          <span className="font-normal text-white">
            {props.selectedRows.length}
          </span>{' '}
          von <span className="font-normal text-white">{itemCount}</span>{' '}
          ausgewählt
        </div>
        {props.children}
        <Tooltip.Root delayDuration={2000}>
          <Tooltip.Trigger asChild>
            <BulkActionBarButton
              onClick={() => props.table.resetRowSelection()}
            >
              <PiX />
            </BulkActionBarButton>
          </Tooltip.Trigger>
          <Tooltip.Content>Auswahl aufheben</Tooltip.Content>
        </Tooltip.Root>
      </div>
    </BulkActionBarContext>
  )
}
