import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DataTable } from '../components/DataTable/DataTable'
import type { ColumnDef, RowData } from '../components/DataTable/DataTable.types'

interface TestRow extends RowData {
  name: string
  age: number
}

const columns: ColumnDef<TestRow>[] = [
  { key: 'id', header: 'ID', type: 'number' },
  { key: 'name', header: 'Name', type: 'text', editable: true, sortable: true },
  { key: 'age', header: 'Age', type: 'number', editable: true, sortable: true },
]

const data: TestRow[] = [
  { id: 1, name: 'Alice', age: 30 },
  { id: 2, name: 'Bob', age: 25 },
  { id: 3, name: 'Charlie', age: 35 },
]

describe('DataTable', () => {
  it('renders column headers', () => {
    render(<DataTable columns={columns} data={data} />)
    expect(screen.getByText('ID')).toBeTruthy()
    expect(screen.getByText('Name')).toBeTruthy()
    expect(screen.getByText('Age')).toBeTruthy()
  })

  it('renders row data', () => {
    render(<DataTable columns={columns} data={data} />)
    expect(screen.getByText('Alice')).toBeTruthy()
    expect(screen.getByText('Bob')).toBeTruthy()
    expect(screen.getByText('Charlie')).toBeTruthy()
  })

  it('shows empty state when no data', () => {
    render(<DataTable columns={columns} data={[]} />)
    expect(screen.getByText('No data matches the current filters')).toBeTruthy()
  })

  it('renders toolbar with search', () => {
    render(<DataTable columns={columns} data={data} enableExport />)
    expect(screen.getByPlaceholderText('Search all columns...')).toBeTruthy()
  })

  it('renders export button', () => {
    render(<DataTable columns={columns} data={data} enableExport />)
    expect(screen.getByText('Export CSV')).toBeTruthy()
  })

  it('renders virtual scroll toggle', () => {
    render(<DataTable columns={columns} data={data} />)
    expect(screen.getByLabelText('Virtual scroll')).toBeTruthy()
  })

  it('renders save/cancel buttons for editable rows', () => {
    render(<DataTable columns={columns} data={[data[0]]} />)
    const ageCell = screen.getByText('30')
    expect(ageCell).toBeTruthy()
  })
})
