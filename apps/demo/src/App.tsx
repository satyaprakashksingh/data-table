import { useMemo, useState } from 'react'
import { DataTable, generateMockData } from '@data-table/core'
import type { ColumnDef } from '@data-table/core'

interface Employee {
  id: number
  name: string
  email: string
  salary: number
  [key: string]: unknown
}

const columns: ColumnDef<Employee>[] = [
  {
    key: 'id',
    header: 'ID',
    type: 'number',
    sortable: true,
    filterable: false,
    editable: false,
    width: 70,
  },
  {
    key: 'name',
    header: 'Name',
    type: 'text',
    sortable: true,
    filterable: true,
    editable: true,
    width: 200,
  },
  {
    key: 'email',
    header: 'Email',
    type: 'text',
    sortable: true,
    filterable: true,
    editable: true,
    width: 250,
  },
  {
    key: 'salary',
    header: 'Salary',
    type: 'number',
    sortable: true,
    filterable: true,
    editable: true,
    width: 120,
  },
]

function App() {
  const [rowCount, setRowCount] = useState(10000)
  const [dataKey, setDataKey] = useState(0)

  const data = useMemo(() => {
    return generateMockData(rowCount)
  }, [rowCount, dataKey])

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Data Table</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Inline editing, sorting, filtering, virtual scrolling
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={rowCount}
                onChange={(e) => setRowCount(Number(e.target.value))}
                className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
              >
                <option value={100}>100 rows</option>
                <option value={1000}>1,000 rows</option>
                <option value={5000}>5,000 rows</option>
                <option value={10000}>10,000 rows</option>
                <option value={50000}>50,000 rows</option>
              </select>
              <button
                onClick={() => setDataKey((k) => k + 1)}
                className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Regenerate Data
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        <DataTable
          columns={columns}
          data={data as Employee[]}
          pageSize={50}
          enableExport
        />
      </main>
    </div>
  )
}

export default App
