import { useMemo, useCallback, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { DataTableProps, RowData, SortConfig, ColumnDef } from './DataTable.types'
import { TableProvider, useTableContext } from '../../context/TableContext'
import { TableHeader } from './TableHeader'
import { TableRow } from './TableRow'
import { TableToolbar } from './TableToolbar'
import { Pagination } from './Pagination'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { sortData } from '../../utils/sortData'
import { filterData } from '../../utils/filterData'
import { exportToCSV } from '../../utils/exportCSV'

const ROW_HEIGHT = 53

function DataTableInner({
  columns,
  enableExport = true,
}: {
  columns: ColumnDef<RowData>[]
  enableExport: boolean
}) {
  const {
    state,
    setPendingChange,
    saveRow,
    cancelRow,
    undoRow,
    setSort,
    setFilters,
    clearFilters,
    setPage,
    setPageSize,
    toggleVirtualization,
  } = useTableContext()

  const hasUnsaved = Object.keys(state.pendingChanges).length > 0
  useUnsavedChanges(hasUnsaved)

  const filteredRows = useMemo(
    () => filterData(state.rows, state.filters),
    [state.rows, state.filters]
  )

  const sortedRows = useMemo(
    () => sortData(filteredRows, state.sortConfig),
    [filteredRows, state.sortConfig]
  )

  const currentRows = sortedRows

  const totalPages = Math.ceil(currentRows.length / state.pagination.pageSize)
  const safePage = Math.min(state.pagination.page, totalPages - 1)

  const handleExport = useCallback(() => {
    exportToCSV(currentRows as RowData[], 'data-table-export.csv')
  }, [currentRows])

  return (
    <div className="border border-gray-200 rounded-lg shadow-sm bg-white overflow-hidden">
      <TableToolbar
        columns={columns}
        filters={state.filters}
        sortConfig={state.sortConfig}
        totalRows={currentRows.length}
        useVirtualization={state.useVirtualization}
        enableExport={enableExport}
        onFiltersChange={setFilters}
        onClearFilters={clearFilters}
        onExport={handleExport}
        onToggleVirtualization={toggleVirtualization}
      />

      {currentRows.length === 0 ? (
        <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
          No data matches the current filters
        </div>
      ) : state.useVirtualization ? (
        <VirtualTable
          columns={columns}
          rows={currentRows}
          pendingChanges={state.pendingChanges}
          committedChanges={state.committedChanges}
          sortConfig={state.sortConfig}
          onSort={setSort}
          onPendingChange={setPendingChange}
          onSave={saveRow}
          onCancel={cancelRow}
          onUndo={undoRow}
        />
      ) : (
        <PaginatedTable
          columns={columns}
          rows={currentRows}
          page={safePage}
          pageSize={state.pagination.pageSize}
          pendingChanges={state.pendingChanges}
          committedChanges={state.committedChanges}
          sortConfig={state.sortConfig}
          onSort={setSort}
          onPendingChange={setPendingChange}
          onSave={saveRow}
          onCancel={cancelRow}
          onUndo={undoRow}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      {hasUnsaved && (
        <div className="px-4 py-2 text-xs text-amber-700 bg-amber-50 border-t border-amber-200">
          You have unsaved changes. Remember to save each row before leaving.
        </div>
      )}
    </div>
  )
}

function VirtualTable({
  columns,
  rows,
  pendingChanges,
  committedChanges,
  sortConfig,
  onSort,
  onPendingChange,
  onSave,
  onCancel,
  onUndo,
}: {
  columns: ColumnDef<RowData>[]
  rows: RowData[]
  pendingChanges: Record<number, Partial<RowData>>
  committedChanges: Record<number, Partial<RowData>>
  sortConfig: SortConfig[]
  onSort: (sorts: SortConfig[]) => void
  onPendingChange: (rowId: number, field: string, value: unknown) => void
  onSave: (rowId: number) => void
  onCancel: (rowId: number) => void
  onUndo: (rowId: number) => void
}) {
  const parentRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  })

  const totalHeight = virtualizer.getTotalSize()

  return (
    <div ref={parentRef} className="overflow-auto" style={{ height: '600px' }}>
      <table className="w-full border-collapse table-fixed">
        <colgroup>
          {columns.map((col) => (
            <col key={col.key} style={{ width: col.width }} />
          ))}
          <col style={{ width: 128 }} />
        </colgroup>
        <TableHeader columns={columns} sortConfig={sortConfig} onSort={onSort} />
        <tbody className="relative" style={{ height: totalHeight }}>
          {virtualizer.getVirtualItems().map((virtualItem) => {
            const row = rows[virtualItem.index]
            if (!row) return null
            const hasPending = pendingChanges[row.id] != null
            return (
              <tr
                key={row.id}
                className={`absolute left-0 w-full border-b border-gray-200 ${
                  hasPending ? 'bg-amber-50' : ''
                } hover:bg-gray-50`}
                style={{
                  top: 0,
                  height: virtualItem.size,
                  transform: `translateY(${virtualItem.start}px)`,
                }}
              >
                <TableRow
                  row={row}
                  columns={columns}
                  pendingChanges={pendingChanges[row.id] as Partial<RowData> | undefined}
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
  )
}

function PaginatedTable({
  columns,
  rows,
  page,
  pageSize,
  pendingChanges,
  committedChanges,
  sortConfig,
  onSort,
  onPendingChange,
  onSave,
  onCancel,
  onUndo,
  onPageChange,
  onPageSizeChange,
}: {
  columns: ColumnDef<RowData>[]
  rows: RowData[]
  page: number
  pageSize: number
  pendingChanges: Record<number, Partial<RowData>>
  committedChanges: Record<number, Partial<RowData>>
  sortConfig: SortConfig[]
  onSort: (sorts: SortConfig[]) => void
  onPendingChange: (rowId: number, field: string, value: unknown) => void
  onSave: (rowId: number) => void
  onCancel: (rowId: number) => void
  onUndo: (rowId: number) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}) {
  const start = page * pageSize
  const pageRows = rows.slice(start, start + pageSize)
  const totalPages = Math.ceil(rows.length / pageSize)

  return (
    <>
      <div className="overflow-auto" style={{ maxHeight: '600px' }}>
        <table className="w-full border-collapse table-fixed">
          <colgroup>
            {columns.map((col) => (
              <col key={col.key} style={{ width: col.width }} />
            ))}
            <col style={{ width: 128 }} />
          </colgroup>
          <TableHeader columns={columns} sortConfig={sortConfig} onSort={onSort} />
          <tbody>
            {pageRows.map((row) => {
              const hasPending = pendingChanges[row.id] != null
              return (
                <tr
                  key={row.id}
                  className={`border-b border-gray-200 ${
                    hasPending ? 'bg-amber-50' : ''
                  } hover:bg-gray-50`}
                >
                  <TableRow
                    row={row}
                    columns={columns}
                    pendingChanges={pendingChanges[row.id] as Partial<RowData> | undefined}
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
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        pageSize={pageSize}
        totalRows={rows.length}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </>
  )
}

export function DataTable<T extends RowData>({
  columns,
  data,
  pageSize = 50,
  enableExport = true,
}: DataTableProps<T>) {
  return (
    <TableProvider initialData={data} pageSize={pageSize}>
      <DataTableInner
        columns={columns as ColumnDef<RowData>[]}
        enableExport={enableExport}
      />
    </TableProvider>
  )
}
