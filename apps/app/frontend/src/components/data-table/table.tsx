import { CheckBox } from '@repo/ui/components/forms/inputs/checkbox.js'
import { ScrollArea } from '@repo/ui/components/scroll-area.js'
import { tw } from '@repo/ui/lib/tw.js'
import type { ColumnDef, RowSelectionState, Table } from '@tanstack/react-table'
import {
  columnFilteringFeature,
  columnSizingFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  type SortingState,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { PiCaretDown, PiCaretUp, PiCircleNotch } from 'react-icons/pi'
import { TablePagination, TableWrapper } from '@/components/table.js'
import { DataTableFilter } from './data-table-filter/index.js'
import type { FilterItemInput } from './data-table-filter/types.js'
import {
  arrHasSome,
  type CustomFilterValue,
  customFilter,
  fuzzySort,
} from './helper.js'
import { SearchBar } from './search-bar/index.jsx'
import type { SearchBarValue } from './search-bar/types.js'

const SIZES = { rowHeight: 'h-10' }
const PAGE_SIZE = 200

export interface TableData {
  id: string
}

const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnSizingFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: {
    arrHasSome,
    custom: customFilter,
  },
  globalFilteringFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    fuzzy: fuzzySort,
  },
})

export type DataTableFeatures = typeof dataTableFeatures

export interface DataTableProps<TData extends TableData> {
  columns: ColumnDef<DataTableFeatures, TData, any>[]
  tableFilterItems: FilterItemInput<TData>[]
  searchBarValue: SearchBarValue
  onSearchBarValueChange: (searchBarValue: SearchBarValue) => void
  data: TData[]
  enableSelection?: boolean
  sorting: SortingState
  onSortingChange: (updater: SortingState) => void
  children?: (props: {
    table: Table<DataTableFeatures, TData>
    selectedRows: TData[]
  }) => React.ReactNode
  onRowClick?: (row: TData) => void
  isLoading?: boolean
  renderMenuItems?: () => React.ReactNode
}

const genericColumnHelper = createColumnHelper<DataTableFeatures, any>()

const selectColumn = genericColumnHelper.display({
  cell: ({ row }) => (
    <CheckBox
      isChecked={row.getIsSelected()}
      disabled={!row.getCanSelect()}
      onChange={(checked) => {
        row.toggleSelected(checked)
      }}
      onClick={(event) => {
        event.stopPropagation()
      }}
    />
  ),
  header: ({ table }) => {
    const someRowSelected = table.getIsSomeRowsSelected()
    const allRowsSelected = table.getIsAllRowsSelected()

    const isChecked = allRowsSelected
      ? true
      : someRowSelected
        ? 'indeterminate'
        : false

    return (
      <CheckBox isChecked={isChecked} onChange={table.toggleAllRowsSelected} />
    )
  },
  id: 'select-col',
  size: 48,
})

export const DataTable = <TData extends TableData>({
  columns,
  searchBarValue,
  onSearchBarValueChange,
  tableFilterItems,
  sorting,
  data,
  enableSelection = false,
  isLoading = false,
  onSortingChange,
  children,
  onRowClick,
  renderMenuItems,
}: DataTableProps<TData>) => {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const allColumns = useMemo<ColumnDef<DataTableFeatures, TData, any>[]>(
    () => (enableSelection ? [selectColumn, ...columns] : columns),
    [enableSelection, columns]
  )

  const tableFilter = useMemo(
    () => new DataTableFilter(tableFilterItems, data),
    [tableFilterItems, data]
  )

  const globalFilter: CustomFilterValue = useMemo(
    () => ({
      filteredIds: tableFilter.getEntityIdsForFilterValue(
        searchBarValue.type === 'filter' ? searchBarValue.filter : []
      ),
      searchTerm:
        searchBarValue.type === 'searchTerm' ? searchBarValue.searchTerm : '',
    }),
    [searchBarValue, tableFilter]
  )

  const filterProperties = useMemo(() => {
    return tableFilter.getFilterProperties()
  }, [tableFilter])

  const table = useTable<DataTableFeatures, TData>({
    columns: allColumns,
    data,
    defaultColumn: {
      filterFn: 'arrHasSome',
      minSize: 1, // means 100%
      size: 1, // means 100%
    },
    features: dataTableFeatures,
    getRowId: (row) => row.id,
    globalFilterFn: 'custom',
    initialState: {
      pagination: { pageIndex: 0, pageSize: PAGE_SIZE },
    },
    onRowSelectionChange: setRowSelection,
    onSortingChange: (updater) => {
      if (typeof updater === 'function') {
        const newSort = updater(sorting)
        onSortingChange(newSort)
      } else {
        onSortingChange(updater)
      }
    },
    state: {
      globalFilter,
      rowSelection,
      sorting,
    },
  })

  // Reset page only when the sorting/filtering context changes, not on every
  // table rerender caused by pagination state updates.
  useEffect(() => {
    if (table.state.pagination.pageIndex !== 0) {
      table.setPageIndex(0)
    }
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [sorting, searchBarValue])

  const total = table.getPrePaginatedRowModel().rows.length
  const { pageIndex, pageSize } = table.state.pagination
  const pageCount = table.getPageCount()
  const currentRows = table.getRowModel().rows
  const columnSizes = table.getAllColumns().map((c) => {
    // Because tanstack table unfortunately does not offer an api for px and fluid column sizes,
    // we are doing some tricks here
    // every size between 1 and 6 treated as fluid size
    // other sizes treated as px size
    const size = c.getSize()
    const isFluidSize = size > 0 && size <= 6

    if (isFluidSize) {
      return `${size * 100}%`
    }

    return `${size}px`
  })

  const start = pageIndex * pageSize
  const end = Math.min(start + currentRows.length, total)

  let bodyContent: React.ReactNode

  if (total === 0) {
    bodyContent = (
      <div className="p-4 text-sm text-gray-500">Keine Einträge</div>
    )
  } else {
    bodyContent = (
      <TableWrapper colWidths={columnSizes}>
        <tbody>
          {currentRows.map((row) => (
            <tr
              key={row.id}
              id={row.id}
              className={tw(
                'hover:bg-gray-50',
                onRowClick ? 'cursor-pointer' : ''
              )}
              onClick={(e) => {
                if (e.currentTarget.id !== row.id) {
                  // Avoid triggering onRowClick when clicking on a button inside the row (e.g. action buttons).
                  return
                }
                onRowClick?.(row.original)
              }}
            >
              {row.getAllCells().map((cell, idx, arr) => {
                const meta = cell.column.columnDef.meta
                const isLast = idx === arr.length - 1
                return (
                  <td
                    key={cell.id}
                    className={tw([
                      'p-2 first:pl-4 last:pr-4 text-sm truncate align-middle text-gray-800',
                      SIZES.rowHeight,
                    ])}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </TableWrapper>
    )
  }

  // Memoize to avoid recreating function instance every render.
  const getPageNumbers = useCallback(() => {
    const maxButtons = 7
    const nums: (number | 'ellipsis')[] = []
    if (pageCount <= maxButtons) {
      // Using forEach-like pattern to respect preference for array methods where practical.
      Array.from({ length: pageCount }).forEach((_, i) => {
        nums.push(i)
      })
    } else {
      const first = 0
      const last = pageCount - 1
      const startWindow = Math.max(first + 1, pageIndex - 1)
      const endWindow = Math.min(last - 1, pageIndex + 1)
      nums.push(first)
      if (startWindow > first + 1) {
        nums.push('ellipsis')
      }
      Array.from({ length: endWindow - startWindow + 1 })
        .map((_, i) => startWindow + i)
        .forEach((n) => {
          nums.push(n)
        })
      if (endWindow < last - 1) {
        nums.push('ellipsis')
      }
      nums.push(last)
    }
    return nums
  }, [pageIndex, pageCount])

  if (isLoading) {
    return (
      <div>
        <PiCircleNotch className="animate-spin" />
      </div>
    )
  }

  return (
    <div className={tw('flex h-full flex-col overflow-hidden')}>
      <div className="mb-2 flex items-center justify-between">
        <div className="w-full">
          <SearchBar
            filterProperties={filterProperties}
            onValueChange={(nextValue) => {
              onSearchBarValueChange(nextValue)
            }}
            value={searchBarValue}
          />
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {renderMenuItems?.()}
        </div>
      </div>
      <div className="">
        <TableWrapper colWidths={columnSizes}>
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr
                key={hg.id}
                className="[&>th]:bg-gray-100 [&>th]:first:rounded-l-lg [&>th]:last:rounded-r-lg"
              >
                {hg.headers.map((header, idx) => {
                  const canSort = header.column.getCanSort()
                  const sorted = header.column.getIsSorted()

                  const headerIcon = (header.column.columnDef.meta as any)
                    ?.headerIcon

                  const title = (
                    <div className="flex items-center gap-1">
                      {headerIcon}
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                    </div>
                  )

                  return (
                    <th
                      scope="col"
                      key={header.id}
                      className={tw(
                        'truncate p-2 text-sm font-medium first:pl-4 last:pr-4',
                        SIZES.rowHeight,
                        idx === hg.headers.length - 1 ? 'border-r-0' : ''
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          {canSort ? (
                            <button
                              type="button"
                              className={tw(
                                'flex cursor-pointer items-center gap-2 rounded-sm transition-colors select-none hover:bg-gray-200/70 hover:text-gray-900',
                                !sorted && 'text-gray-500'
                              )}
                              onClick={() => {
                                if (!canSort) {
                                  return
                                }

                                header.column.toggleSorting()
                              }}
                            >
                              {title}
                              <span className="flex w-3 items-center">
                                {sorted === 'asc' && <PiCaretUp />}
                                {sorted === 'desc' && <PiCaretDown />}
                              </span>
                            </button>
                          ) : (
                            <div className="cursor-default text-gray-500">
                              {title}
                              <span className="flex w-3 items-center">
                                {sorted === 'asc' && <PiCaretUp />}
                                {sorted === 'desc' && <PiCaretDown />}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
        </TableWrapper>
      </div>
      <ScrollArea.Root className="relative">
        <ScrollArea.Viewport>{bodyContent}</ScrollArea.Viewport>

        <div
          className="absolute top-6 left-1/2"
          style={{
            transform: 'translateX(-50%)',
          }}
        >
          {children?.({
            selectedRows: table
              .getSelectedRowModel()
              .flatRows.map((r) => r.original),
            table,
          })}
        </div>
      </ScrollArea.Root>
      <TablePagination
        total={total}
        start={start}
        end={end}
        pageIndex={pageIndex}
        pageCount={pageCount}
        canPrev={table.getCanPreviousPage()}
        canNext={table.getCanNextPage()}
        getPageNumbers={getPageNumbers}
        onFirst={() => table.setPageIndex(0)}
        onPrev={() => table.previousPage()}
        onPage={(n) => table.setPageIndex(n)}
        onNext={() => table.nextPage()}
        onLast={() => table.setPageIndex(pageCount - 1)}
      />
    </div>
  )
}
