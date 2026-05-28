import { createContext, useContext, type ReactNode } from 'react'
import type { TableState } from '../components/DataTable/DataTable.types'
import { useTableReducer } from '../hooks/useTableReducer'

interface TableContextValue extends ReturnType<typeof useTableReducer> {}

const TableContext = createContext<TableContextValue | null>(null)

interface TableProviderProps {
  children: ReactNode
  initialData: TableState['rows']
  pageSize?: number
}

export function TableProvider({ children, initialData, pageSize = 50 }: TableProviderProps) {
  const tableState = useTableReducer(initialData, pageSize)
  return (
    <TableContext.Provider value={tableState}>
      {children}
    </TableContext.Provider>
  )
}

export function useTableContext(): TableContextValue {
  const ctx = useContext(TableContext)
  if (!ctx) {
    throw new Error('useTableContext must be used within a TableProvider')
  }
  return ctx
}
