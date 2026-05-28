export type CellType = 'text' | 'number'

export interface ColumnDef<T> {
  key: keyof T & string
  header: string
  type: CellType
  sortable?: boolean
  filterable?: boolean
  editable?: boolean
  width?: number | string
}

export interface DataTableProps<T> {
  columns: ColumnDef<T>[]
  data: T[]
  pageSize?: number
  virtualizeThreshold?: number
  enableExport?: boolean
}

export interface SortConfig {
  key: string
  direction: 'asc' | 'desc'
}

export interface FilterConfig {
  globalSearch: string
  columnFilters: Record<string, string>
}

export interface RowData {
  id: number
  [key: string]: unknown
}

export interface TableState {
  rows: RowData[]
  originalRows: RowData[]
  pendingChanges: Record<number, Partial<RowData>>
  committedChanges: Record<number, Partial<RowData>>
  sortConfig: SortConfig[]
  filters: FilterConfig
  pagination: {
    page: number
    pageSize: number
  }
  useVirtualization: boolean
  editedRows: Set<number>
}

export type TableAction =
  | { type: 'SET_ROWS'; payload: RowData[] }
  | { type: 'SET_PENDING_CHANGE'; payload: { rowId: number; field: string; value: unknown } }
  | { type: 'SAVE_ROW'; payload: number }
  | { type: 'CANCEL_ROW'; payload: number }
  | { type: 'UNDO_ROW'; payload: number }
  | { type: 'SET_SORT'; payload: SortConfig[] }
  | { type: 'SET_FILTERS'; payload: FilterConfig }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'SET_PAGE_SIZE'; payload: number }
  | { type: 'TOGGLE_VIRTUALIZATION'; payload: boolean }
