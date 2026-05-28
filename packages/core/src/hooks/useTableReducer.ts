import { useReducer, useCallback } from 'react'
import type { TableState, TableAction, RowData } from '../components/DataTable/DataTable.types'

function deepCloneRows(rows: RowData[]): RowData[] {
  return rows.map((r) => ({ ...r }))
}

function createInitialState(data: RowData[], pageSize: number): TableState {
  return {
    rows: deepCloneRows(data),
    originalRows: deepCloneRows(data),
    pendingChanges: {},
    committedChanges: {},
    sortConfig: [],
    filters: {
      globalSearch: '',
      columnFilters: {},
    },
    pagination: { page: 0, pageSize },
    useVirtualization: data.length > 1000,
    editedRows: new Set(),
  }
}

function tableReducer(state: TableState, action: TableAction): TableState {
  switch (action.type) {
    case 'SET_ROWS':
      return {
        ...state,
        rows: deepCloneRows(action.payload),
        originalRows: deepCloneRows(action.payload),
        pendingChanges: {},
        committedChanges: {},
        editedRows: new Set(),
      }

    case 'SET_PENDING_CHANGE': {
      const { rowId, field, value } = action.payload
      const pending = { ...state.pendingChanges }
      if (!pending[rowId]) {
        pending[rowId] = {}
      }
      pending[rowId] = { ...pending[rowId], [field]: value }
      const edited = new Set(state.editedRows)
      edited.add(rowId)
      return { ...state, pendingChanges: pending, editedRows: edited }
    }

    case 'SAVE_ROW': {
      const rowId = action.payload
      const pending = state.pendingChanges[rowId]
      if (!pending) return state
      const newPending = { ...state.pendingChanges }
      delete newPending[rowId]
      const committed = { ...state.committedChanges }
      if (!committed[rowId]) {
        committed[rowId] = {}
      }
      committed[rowId] = { ...committed[rowId], ...pending }
      const rows = state.rows.map((row) =>
        row.id === rowId ? { ...row, ...pending } : row
      )
      const edited = new Set(state.editedRows)
      edited.delete(rowId)
      return {
        ...state,
        rows,
        pendingChanges: newPending,
        committedChanges: committed,
        editedRows: edited,
      }
    }

    case 'CANCEL_ROW': {
      const rowId = action.payload
      const newPending = { ...state.pendingChanges }
      delete newPending[rowId]
      const edited = new Set(state.editedRows)
      edited.delete(rowId)
      return { ...state, pendingChanges: newPending, editedRows: edited }
    }

    case 'UNDO_ROW': {
      const rowId = action.payload
      const committed = state.committedChanges[rowId]
      if (!committed) return state
      const original = state.originalRows.find((r) => r.id === rowId)
      if (!original) return state
      const newCommitted = { ...state.committedChanges }
      delete newCommitted[rowId]
      const rows = state.rows.map((row) =>
        row.id === rowId ? { ...original } : row
      )
      return {
        ...state,
        rows,
        committedChanges: newCommitted,
        pendingChanges: { ...state.pendingChanges },
        editedRows: new Set(state.editedRows),
      }
    }

    case 'SET_SORT':
      return { ...state, sortConfig: action.payload, pagination: { ...state.pagination, page: 0 } }

    case 'SET_FILTERS':
      return { ...state, filters: action.payload, pagination: { ...state.pagination, page: 0 } }

    case 'CLEAR_FILTERS':
      return {
        ...state,
        filters: { globalSearch: '', columnFilters: {} },
        pagination: { ...state.pagination, page: 0 },
      }

    case 'SET_PAGE':
      return { ...state, pagination: { ...state.pagination, page: action.payload } }

    case 'SET_PAGE_SIZE':
      return { ...state, pagination: { ...state.pagination, page: 0, pageSize: action.payload } }

    case 'TOGGLE_VIRTUALIZATION':
      return { ...state, useVirtualization: action.payload }

    default:
      return state
  }
}

export function useTableReducer(initialData: RowData[], pageSize: number = 50) {
  const [state, dispatch] = useReducer(
    tableReducer,
    { data: initialData, pageSize },
    (init) => createInitialState(init.data, init.pageSize)
  )

  const setPendingChange = useCallback(
    (rowId: number, field: string, value: unknown) =>
      dispatch({ type: 'SET_PENDING_CHANGE', payload: { rowId, field, value } }),
    []
  )

  const saveRow = useCallback(
    (rowId: number) => dispatch({ type: 'SAVE_ROW', payload: rowId }),
    []
  )

  const cancelRow = useCallback(
    (rowId: number) => dispatch({ type: 'CANCEL_ROW', payload: rowId }),
    []
  )

  const undoRow = useCallback(
    (rowId: number) => dispatch({ type: 'UNDO_ROW', payload: rowId }),
    []
  )

  const setSort = useCallback(
    (sortConfig: TableState['sortConfig']) =>
      dispatch({ type: 'SET_SORT', payload: sortConfig }),
    []
  )

  const setFilters = useCallback(
    (filters: TableState['filters']) =>
      dispatch({ type: 'SET_FILTERS', payload: filters }),
    []
  )

  const clearFilters = useCallback(
    () => dispatch({ type: 'CLEAR_FILTERS' }),
    []
  )

  const setPage = useCallback(
    (page: number) => dispatch({ type: 'SET_PAGE', payload: page }),
    []
  )

  const setPageSize = useCallback(
    (size: number) => dispatch({ type: 'SET_PAGE_SIZE', payload: size }),
    []
  )

  const toggleVirtualization = useCallback(
    (use: boolean) => dispatch({ type: 'TOGGLE_VIRTUALIZATION', payload: use }),
    []
  )

  return {
    state,
    dispatch,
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
  }
}
