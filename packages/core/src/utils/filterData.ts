import type { RowData, FilterConfig } from '../components/DataTable/DataTable.types'

export function filterData(rows: RowData[], filters: FilterConfig): RowData[] {
  let filtered = rows

  if (filters.globalSearch) {
    const search = filters.globalSearch.toLowerCase()
    filtered = filtered.filter((row) =>
      Object.values(row).some(
        (val) => val != null && String(val).toLowerCase().includes(search)
      )
    )
  }

  for (const [key, value] of Object.entries(filters.columnFilters)) {
    if (!value) continue
    const lowerValue = value.toLowerCase()
    filtered = filtered.filter((row) => {
      const cellValue = row[key]
      if (cellValue == null) return false
      if (typeof cellValue === 'number') {
        return String(cellValue).includes(lowerValue)
      }
      return String(cellValue).toLowerCase().includes(lowerValue)
    })
  }

  return filtered
}
