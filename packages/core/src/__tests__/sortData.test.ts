import { describe, it, expect } from 'vitest'
import { sortData } from '../utils/sortData'
import type { RowData, SortConfig } from '../components/DataTable/DataTable.types'

const data: RowData[] = [
  { id: 1, name: 'Charlie', salary: 50000 },
  { id: 2, name: 'Alice', salary: 70000 },
  { id: 3, name: 'Bob', salary: 60000 },
]

describe('sortData', () => {
  it('returns unsorted data when sortConfig is empty', () => {
    const result = sortData(data, [])
    expect(result).toEqual(data)
  })

  it('sorts by name ascending', () => {
    const config: SortConfig[] = [{ key: 'name', direction: 'asc' }]
    const result = sortData(data, config)
    expect(result[0].name).toBe('Alice')
    expect(result[1].name).toBe('Bob')
    expect(result[2].name).toBe('Charlie')
  })

  it('sorts by name descending', () => {
    const config: SortConfig[] = [{ key: 'name', direction: 'desc' }]
    const result = sortData(data, config)
    expect(result[0].name).toBe('Charlie')
    expect(result[2].name).toBe('Alice')
  })

  it('sorts by salary ascending', () => {
    const config: SortConfig[] = [{ key: 'salary', direction: 'asc' }]
    const result = sortData(data, config)
    expect(result[0].salary).toBe(50000)
    expect(result[2].salary).toBe(70000)
  })

  it('handles multi-column sort', () => {
    const multiData: RowData[] = [
      { id: 1, name: 'Alice', salary: 50000 },
      { id: 2, name: 'Alice', salary: 70000 },
      { id: 3, name: 'Bob', salary: 60000 },
    ]
    const config: SortConfig[] = [
      { key: 'name', direction: 'asc' },
      { key: 'salary', direction: 'desc' },
    ]
    const result = sortData(multiData, config)
    expect(result[0].id).toBe(2) // Alice, 70000
    expect(result[1].id).toBe(1) // Alice, 50000
    expect(result[2].id).toBe(3) // Bob, 60000
  })
})
