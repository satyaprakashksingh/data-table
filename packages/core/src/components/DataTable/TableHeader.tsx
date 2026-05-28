import type { ColumnDef, SortConfig } from './DataTable.types'

interface TableHeaderProps<T> {
  columns: ColumnDef<T>[]
  sortConfig: SortConfig[]
  onSort: (sorts: SortConfig[]) => void
}

export function TableHeader<T>({ columns, sortConfig, onSort }: TableHeaderProps<T>) {
  function handleClick(key: string) {
    const existing = sortConfig.find((s) => s.key === key)
    if (!existing) {
      onSort([...sortConfig, { key, direction: 'asc' }])
    } else if (existing.direction === 'asc') {
      onSort(sortConfig.map((s) => (s.key === key ? { ...s, direction: 'desc' } : s)))
    } else {
      onSort(sortConfig.filter((s) => s.key !== key))
    }
  }

  function getSortIcon(key: string): string {
    const sort = sortConfig.find((s) => s.key === key)
    if (!sort) return '↕'
    return sort.direction === 'asc' ? '↑' : '↓'
  }

  function getSortOrder(key: string): number {
    const idx = sortConfig.findIndex((s) => s.key === key)
    return idx === -1 ? 0 : idx + 1
  }

  return (
    <thead className="bg-gray-100">
      <tr>
        {columns.map((col) => (
          <th
            key={col.key}
            className={`px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider align-middle ${
              col.sortable ? 'cursor-pointer select-none hover:bg-gray-200' : ''
            }`}
            style={{ width: col.width }}
            onClick={() => col.sortable && handleClick(col.key)}
          >
            <span className="flex items-center gap-1">
              {col.header}
              {col.sortable && (
                <span className="text-gray-400 text-xs">
                  {getSortIcon(col.key)}
                  {getSortOrder(col.key) > 0 && (
                    <sup className="ml-0.5 text-[10px]">{getSortOrder(col.key)}</sup>
                  )}
                </span>
              )}
            </span>
          </th>
        ))}
        <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider align-middle w-32">
          Actions
        </th>
      </tr>
    </thead>
  )
}
