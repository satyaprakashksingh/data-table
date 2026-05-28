import type { RowData, SortConfig } from '../components/DataTable/DataTable.types'

export function sortData(rows: RowData[], sortConfig: SortConfig[]): RowData[] {
  if (sortConfig.length === 0) return rows

  const sorted = [...rows]
  sorted.sort((a, b) => {
    for (const sort of sortConfig) {
      const aVal = a[sort.key]
      const bVal = b[sort.key]
      let cmp = 0

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        cmp = aVal - bVal
      } else {
        cmp = String(aVal).localeCompare(String(bVal))
      }

      if (cmp !== 0) {
        return sort.direction === 'asc' ? cmp : -cmp
      }
    }
    return 0
  })
  return sorted
}
