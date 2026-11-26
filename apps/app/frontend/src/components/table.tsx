import { DivButton } from '@repo/ui/components/div-button.js'
import { tw } from '@repo/ui/lib/tw.js'
import { SYMBOLS } from '@repo/utils'
import React from 'react'

// UI-only building blocks for data tables. No data-fetching or domain logic here.

export const TableWrapper: React.FC<{
  colWidths?: string[]
  children: React.ReactNode
  className?: string
}> = ({ colWidths, children, className }) => (
  <table className={tw('w-full table-fixed border-collapse', className)}>
    {colWidths && (
      <colgroup>
        {colWidths.map((w, i) => (
          <col
            // biome-ignore lint/suspicious/noArrayIndexKey: this is a simple table, index is fine here
            key={`${w}-${i}`}
            style={{ width: w }}
          />
        ))}
      </colgroup>
    )}
    {children}
  </table>
)

export const TableHeader: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <thead>{children}</thead>

export const TableHeaderRow: React.FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className }) => <tr className={className}>{children}</tr>

export const TableHeadCell: React.FC<{
  children: React.ReactNode
  className?: string
  isSortable?: boolean
  sorted?: false | 'asc' | 'desc'
  onSort?: () => void
}> = ({ children, className, isSortable, sorted, onSort }) => (
  <th scope="col" className={className}>
    {isSortable ? (
      <DivButton
        onClick={onSort}
        className="flex w-full items-center gap-1 rounded-sm px-1 text-left select-none hover:bg-gray-200/70"
      >
        {children}
      </DivButton>
    ) : (
      <span className="block px-1 select-none">{children}</span>
    )}
  </th>
)

export const TableBody: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <tbody>{children}</tbody>

export const TableRow: React.FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className }) => <tr className={className}>{children}</tr>

export const TableCell: React.FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className }) => <td className={className}>{children}</td>

export interface TablePaginationProps {
  total: number
  start: number
  end: number
  pageIndex: number
  pageCount: number
  canPrev: boolean
  canNext: boolean
  getPageNumbers: () => (number | 'ellipsis')[]
  onFirst: () => void
  onPrev: () => void
  onPage: (n: number) => void
  onNext: () => void
  onLast: () => void
}

export const TablePagination: React.FC<TablePaginationProps> = ({
  total,
  start,
  end,
  pageIndex,
  pageCount,
  canPrev,
  canNext,
  getPageNumbers,
  onFirst,
  onPrev,
  onPage,
  onNext,
  onLast,
}) => {
  const pageSizeExceeded = total > end - start
  return (
    <div className="flex flex-col gap-2 border-t border-gray-200 bg-white p-3 text-sm text-gray-700">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          {total === 0 ? (
            '0 Ergebnisse'
          ) : (
            <span>
              Zeige{' '}
              <b>
                {start + 1}
                {SYMBOLS.none}
                {end}
              </b>{' '}
              von <b>{total}</b> Ergebnissen
            </span>
          )}
        </div>
        {pageSizeExceeded && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!canPrev}
              onClick={onFirst}
              className="cursor-pointer rounded-sm border border-gray-300 bg-white px-2 py-1 text-xs font-medium hover:bg-gray-50 disabled:opacity-40"
            >
              « Erste
            </button>
            <button
              type="button"
              disabled={!canPrev}
              onClick={onPrev}
              className="cursor-pointer rounded-sm border border-gray-300 bg-white px-2 py-1 text-xs font-medium hover:bg-gray-50 disabled:opacity-40"
            >
              ‹ Zurück
            </button>
            {getPageNumbers().map((p) =>
              p === 'ellipsis' ? (
                <span
                  key={`ellipsis-${pageIndex}-${pageCount}-${Math.random()}`}
                  className="px-2 text-xs text-gray-500"
                >
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPage(p)}
                  className={`min-w-8 cursor-pointer rounded-sm border px-2 py-1 text-xs font-medium ${
                    p === pageIndex
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {p + 1}
                </button>
              )
            )}
            <button
              type="button"
              disabled={!canNext}
              onClick={onNext}
              className="cursor-pointer rounded-sm border border-gray-300 bg-white px-2 py-1 text-xs font-medium hover:bg-gray-50 disabled:opacity-40"
            >
              Weiter ›
            </button>
            <button
              type="button"
              disabled={!canNext}
              onClick={onLast}
              className="cursor-pointer rounded-sm border border-gray-300 bg-white px-2 py-1 text-xs font-medium hover:bg-gray-50 disabled:opacity-40"
            >
              Letzte »
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
