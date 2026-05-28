import { useState, useRef, useEffect, type ChangeEvent } from 'react'
import type { ColumnDef, RowData } from './DataTable.types'

interface FilterPopoverProps<T> {
  columns: ColumnDef<T>[]
  columnFilters: Record<string, string>
  onFilterChange: (key: string, value: string) => void
}

export function FilterPopover<T extends RowData>({
  columns,
  columnFilters,
  onFilterChange,
}: FilterPopoverProps<T>) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClick)
      return () => document.removeEventListener('mousedown', handleClick)
    }
  }, [open])

  const filterableColumns = columns.filter((c) => c.filterable)

  function handleInputChange(key: string, e: ChangeEvent<HTMLInputElement>) {
    onFilterChange(key, e.target.value)
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`px-3 py-1.5 text-sm border rounded transition-colors ${
          open || Object.values(columnFilters).some((v) => v)
            ? 'bg-blue-50 border-blue-300 text-blue-700'
            : 'border-gray-300 text-gray-600 hover:bg-gray-50'
        }`}
      >
        Filters
        {Object.values(columnFilters).some((v) => v) && (
          <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 text-[10px] bg-blue-600 text-white rounded-full">
            {Object.values(columnFilters).filter((v) => v).length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-20 p-3">
          <div className="text-xs font-semibold text-gray-500 uppercase mb-2">
            Column Filters
          </div>
          <div className="space-y-2">
            {filterableColumns.map((col) => (
              <div key={col.key}>
                <label className="block text-xs text-gray-600 mb-0.5">
                  {col.header}
                </label>
                <input
                  type={col.type === 'number' ? 'number' : 'text'}
                  value={columnFilters[col.key] || ''}
                  onChange={(e) => handleInputChange(col.key, e)}
                  placeholder={`Filter ${col.header}...`}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-400"
                />
              </div>
            ))}
          </div>
          {filterableColumns.length === 0 && (
            <p className="text-sm text-gray-400">No filterable columns</p>
          )}
        </div>
      )}
    </div>
  )
}
