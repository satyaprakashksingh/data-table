import { type ChangeEvent } from 'react'
import type { ColumnDef, RowData, FilterConfig, SortConfig } from './DataTable.types'
import { FilterPopover } from './FilterPopover'

interface TableToolbarProps<T> {
  columns: ColumnDef<T>[]
  filters: FilterConfig
  sortConfig: SortConfig[]
  totalRows: number
  useVirtualization: boolean
  enableExport: boolean
  onFiltersChange: (filters: FilterConfig) => void
  onClearFilters: () => void
  onExport: () => void
  onToggleVirtualization: (use: boolean) => void
}

export function TableToolbar<T extends RowData>({
  columns,
  filters,
  totalRows,
  useVirtualization,
  enableExport,
  onFiltersChange,
  onClearFilters,
  onExport,
  onToggleVirtualization,
}: TableToolbarProps<T>) {
  function handleSearchInput(e: ChangeEvent<HTMLInputElement>) {
    onFiltersChange({ ...filters, globalSearch: e.target.value })
  }

  function handleColumnFilterChange(key: string, value: string) {
    onFiltersChange({
      ...filters,
      columnFilters: { ...filters.columnFilters, [key]: value },
    })
  }

  const hasActiveFilters =
    filters.globalSearch !== '' || Object.values(filters.columnFilters).some((v) => v)

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
      <div className="flex items-center gap-3 flex-1">
        <div className="relative">
          <svg
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={filters.globalSearch}
            onChange={handleSearchInput}
            placeholder="Search all columns..."
            className="pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400 w-60"
          />
        </div>

        <FilterPopover
          columns={columns}
          columnFilters={filters.columnFilters}
          onFilterChange={handleColumnFilterChange}
        />

        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="px-2 py-1.5 text-sm text-red-600 hover:text-red-800 transition-colors"
          >
            Clear filters
          </button>
        )}

        <span className="text-sm text-gray-500 ml-2">
          {totalRows.toLocaleString()} row{totalRows !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={useVirtualization}
            onChange={(e) => onToggleVirtualization(e.target.checked)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-400"
          />
          Virtual scroll
        </label>

        {enableExport && (
          <button
            onClick={onExport}
            className="px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
          >
            Export CSV
          </button>
        )}
      </div>
    </div>
  )
}
