import { memo, useCallback, useState } from 'react'
import type { ColumnDef, RowData } from './DataTable.types'
import { TableCell } from './TableCell'

interface TableRowProps<T extends RowData> {
  row: T
  columns: ColumnDef<T>[]
  pendingChanges: Partial<T> | undefined
  hasCommittedChanges: boolean
  onPendingChange: (rowId: number, field: string, value: unknown) => void
  onSave: (rowId: number) => void
  onCancel: (rowId: number) => void
  onUndo: (rowId: number) => void
}

function TableRowInner<T extends RowData>({
  row,
  columns,
  pendingChanges,
  hasCommittedChanges,
  onPendingChange,
  onSave,
  onCancel,
  onUndo,
}: TableRowProps<T>) {
  const [editingCell, setEditingCell] = useState<string | null>(null)
  const hasPending = pendingChanges != null

  function handleStartEdit(field: string) {
    setEditingCell(field)
  }

  const handleCellChange = useCallback(
    (value: unknown) => {
      if (editingCell) {
        onPendingChange(row.id, editingCell, value)
      }
    },
    [row.id, editingCell, onPendingChange]
  )

  function handleCellSave() {
    setEditingCell(null)
  }

  function handleCellCancel() {
    setEditingCell(null)
  }

  function handleSaveRow() {
    onSave(row.id)
    setEditingCell(null)
  }

  function handleCancelRow() {
    onCancel(row.id)
    setEditingCell(null)
  }

  return (
    <>
      {columns.map((col) => (
        <TableCell
          key={col.key}
          row={row}
          column={col}
          isEditing={editingCell === col.key}
          pendingValue={pendingChanges?.[col.key]}
          onStartEdit={() => handleStartEdit(col.key)}
          onChange={handleCellChange}
          onSave={handleCellSave}
          onCancel={handleCellCancel}
        />
      ))}
      <td className="px-4 py-2.5 whitespace-nowrap align-middle">
        <div className="flex gap-1">
          {hasPending && (
            <>
              <button
                onClick={handleSaveRow}
                className="px-2 py-1 text-xs font-medium text-white bg-green-600 rounded hover:bg-green-700 transition-colors"
                title="Save changes"
              >
                Save
              </button>
              <button
                onClick={handleCancelRow}
                className="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                title="Cancel changes"
              >
                Cancel
              </button>
            </>
          )}
          {hasCommittedChanges && !hasPending && (
            <button
              onClick={() => onUndo(row.id)}
              className="px-2 py-1 text-xs font-medium text-white bg-orange-500 rounded hover:bg-orange-600 transition-colors"
              title="Undo changes"
            >
              Undo
            </button>
          )}
        </div>
      </td>
    </>
  )
}

export const TableRow = memo(TableRowInner) as typeof TableRowInner
