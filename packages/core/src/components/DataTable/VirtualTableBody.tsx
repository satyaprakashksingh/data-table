import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { RowData, ColumnDef } from './DataTable.types'
import { TableRow } from './TableRow'

interface VirtualTableBodyProps<T extends RowData> {
  rows: T[]
  columns: ColumnDef<T>[]
  pendingChanges: Record<number, Partial<T>>
  committedChanges: Record<number, Partial<T>>
  onPendingChange: (rowId: number, field: string, value: unknown) => void
  onSave: (rowId: number) => void
  onCancel: (rowId: number) => void
  onUndo: (rowId: number) => void
}

const ROW_HEIGHT = 53

export function VirtualTableBody<T extends RowData>({
  rows,
  columns,
  pendingChanges,
  committedChanges,
  onPendingChange,
  onSave,
  onCancel,
  onUndo,
}: VirtualTableBodyProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  })

  return (
    <div
      ref={parentRef}
      className="overflow-auto"
      style={{ height: '600px' }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        <table className="w-full border-collapse table-fixed">
          <tbody>
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const row = rows[virtualItem.index]
              if (!row) return null
              return (
                <tr
                  key={row.id}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                  }}
                >
                  <TableRow
                    row={row}
                    columns={columns}
                    pendingChanges={pendingChanges[row.id] as Partial<T> | undefined}
                    hasCommittedChanges={committedChanges[row.id] != null}
                    onPendingChange={onPendingChange}
                    onSave={onSave}
                    onCancel={onCancel}
                    onUndo={onUndo}
                  />
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

interface PaginatedTableBodyProps<T extends RowData> {
  rows: T[]
  columns: ColumnDef<T>[]
  page: number
  pageSize: number
  pendingChanges: Record<number, Partial<T>>
  committedChanges: Record<number, Partial<T>>
  onPendingChange: (rowId: number, field: string, value: unknown) => void
  onSave: (rowId: number) => void
  onCancel: (rowId: number) => void
  onUndo: (rowId: number) => void
}

export function PaginatedTableBody<T extends RowData>({
  rows,
  columns,
  page,
  pageSize,
  pendingChanges,
  committedChanges,
  onPendingChange,
  onSave,
  onCancel,
  onUndo,
}: PaginatedTableBodyProps<T>) {
  const start = page * pageSize
  const pageRows = rows.slice(start, start + pageSize)

  return (
    <div className="overflow-auto" style={{ maxHeight: '600px' }}>
      <table className="w-full border-collapse table-fixed">
        <tbody>
          {pageRows.map((row) => (
            <TableRow
              key={row.id}
              row={row}
              columns={columns}
              pendingChanges={pendingChanges[row.id] as Partial<T> | undefined}
              hasCommittedChanges={committedChanges[row.id] != null}
              onPendingChange={onPendingChange}
              onSave={onSave}
              onCancel={onCancel}
              onUndo={onUndo}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
