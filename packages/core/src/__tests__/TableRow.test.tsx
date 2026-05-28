import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TableRow } from '../components/DataTable/TableRow'
import type { ColumnDef, RowData } from '../components/DataTable/DataTable.types'

interface TestRow extends RowData {
  name: string
  age: number
}

const columns: ColumnDef<TestRow>[] = [
  { key: 'id', header: 'ID', type: 'number' },
  { key: 'name', header: 'Name', type: 'text', editable: true },
  { key: 'age', header: 'Age', type: 'number', editable: true },
]

const row: TestRow = { id: 1, name: 'Alice', age: 30 }

describe('TableRow', () => {
  it('renders row data', () => {
    render(
      <table>
        <tbody>
          <tr>
            <TableRow
              row={row}
              columns={columns}
              pendingChanges={undefined}
              hasCommittedChanges={false}
              onPendingChange={vi.fn()}
              onSave={vi.fn()}
              onCancel={vi.fn()}
              onUndo={vi.fn()}
            />
          </tr>
        </tbody>
      </table>
    )
    expect(screen.getByText('Alice')).toBeTruthy()
    expect(screen.getByText('30')).toBeTruthy()
  })

  it('shows save/cancel buttons when pending changes exist', () => {
    render(
      <table>
        <tbody>
          <tr>
            <TableRow
              row={row}
              columns={columns}
              pendingChanges={{ name: 'Alicia' }}
              hasCommittedChanges={false}
              onPendingChange={vi.fn()}
              onSave={vi.fn()}
              onCancel={vi.fn()}
              onUndo={vi.fn()}
            />
          </tr>
        </tbody>
      </table>
    )
    expect(screen.getByText('Save')).toBeTruthy()
    expect(screen.getByText('Cancel')).toBeTruthy()
  })

  it('shows undo button when committed changes exist and no pending', () => {
    render(
      <table>
        <tbody>
          <tr>
            <TableRow
              row={row}
              columns={columns}
              pendingChanges={undefined}
              hasCommittedChanges={true}
              onPendingChange={vi.fn()}
              onSave={vi.fn()}
              onCancel={vi.fn()}
              onUndo={vi.fn()}
            />
          </tr>
        </tbody>
      </table>
    )
    expect(screen.getByText('Undo')).toBeTruthy()
  })
})
