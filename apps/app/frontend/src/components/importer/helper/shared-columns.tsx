import { createColumnHelper } from '@tanstack/react-table'
import { PiArrowRight } from 'react-icons/pi'
import type { DataTableFeatures } from '@/components/data-table/table.jsx'

const columnHelper = createColumnHelper<DataTableFeatures, any>()

export const arrowColumn = columnHelper.display({
  cell: (info) => {
    return (
      <div className="flex justify-end">
        <PiArrowRight className="text-gray-500" />
      </div>
    )
  },
  header: '',
  id: 'arrow',
})
