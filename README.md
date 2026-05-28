# Advanced Editable Data Table

A reusable React data table component with inline editing, sorting, filtering, pagination, and virtual scrolling for handling 10,000+ rows efficiently.

## Features

- **Inline Editing** — Click any editable cell to modify text or numeric values. Save, cancel, or undo per row.
- **Virtual Scrolling** — Renders only ~30 DOM nodes regardless of total rows using `@tanstack/react-virtual`.
- **Pagination Fallback** — Toggle between virtual scroll and traditional pagination.
- **Multi-Column Sorting** — Click column headers to sort asc/desc. Shift+click for multi-column sort.
- **Global + Column Filtering** — Search across all columns or filter specific columns.
- **CSV Export** — Export visible (filtered/sorted) data to CSV.
- **Unsaved Changes Warning** — Prompts before leaving with unsaved edits.
- **10,000+ Row Performance** — Memoized rows, debounced filters, O(1) pending change lookups.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | React 18 + TypeScript |
| Monorepo | Turborepo + PNPM workspaces |
| Build | Vite |
| Virtualization | `@tanstack/react-virtual` |
| Styling | Tailwind CSS (shipped as classes) |
| State | React Context + `useReducer` |
| Testing | Vitest + Testing Library |

## Setup

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run the demo
pnpm dev
# Opens at http://localhost:5173
```

## Running Tests

```bash
# All tests
pnpm test

# Core package tests only
pnpm --filter @data-table/core test

# Demo tests
pnpm --filter @data-table/demo test
```

## Project Structure

```
data-table/
├── apps/demo/              # Demo app consuming the library
│   └── src/App.tsx         # Example usage with 10,000 mock rows
├── packages/core/          # The @data-table/core reusable library
│   └── src/
│       ├── components/DataTable/
│       │   ├── DataTable.tsx       # Main component
│       │   ├── DataTable.types.ts  # Public & internal types
│       │   ├── TableRow.tsx        # Memoized row with edit controls
│       │   ├── TableCell.tsx       # Inline editor (text/number)
│       │   ├── TableHeader.tsx     # Sortable column headers
│       │   ├── VirtualTableBody.tsx # Virtualized & paginated bodies
│       │   ├── TableToolbar.tsx    # Search, filters, export
│       │   ├── Pagination.tsx      # Pagination controls
│       │   └── FilterPopover.tsx   # Column filter UI
│       ├── context/TableContext.tsx
│       ├── hooks/
│       │   ├── useTableReducer.ts  # Core state management
│       │   ├── useUnsavedChanges.ts
│       │   └── useDebounce.ts
│       ├── utils/
│       │   ├── generateData.ts     # Mock data generator
│       │   ├── sortData.ts         # Multi-column sort
│       │   ├── filterData.ts       # Text/numeric filter
│       │   └── exportCSV.ts        # CSV export
│       └── index.ts                # Public API
├── package.json             # Workspace root
├── pnpm-workspace.yaml
├── turbo.json
└── vitest.config.ts
```

## Usage

```tsx
import { DataTable, generateMockData } from '@data-table/core'
import type { ColumnDef } from '@data-table/core'

interface Employee {
  id: number
  name: string
  email: string
  department: string
  salary: number
  [key: string]: unknown
}

const columns: ColumnDef<Employee>[] = [
  { key: 'name', header: 'Name', type: 'text', sortable: true, filterable: true, editable: true },
  { key: 'email', header: 'Email', type: 'text', sortable: true, editable: true },
  { key: 'salary', header: 'Salary', type: 'number', sortable: true, filterable: true, editable: true },
]

function App() {
  const data = useMemo(() => generateMockData(10000), [])
  return (
    <DataTable
      columns={columns}
      data={data}
      pageSize={50}
      enableExport
    />
  )
}
```

## Public API

```tsx
interface ColumnDef<T> {
  key: keyof T & string
  header: string
  type: 'text' | 'number'
  sortable?: boolean
  filterable?: boolean
  editable?: boolean
  width?: number | string
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[]
  data: T[]
  pageSize?: number           // default 50
  enableExport?: boolean      // default true
}
```

## Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State management | Context + useReducer | Built-in, no extra deps, sufficient for single table scope |
| Virtualization | @tanstack/react-virtual | Modern, no wrapper DOM, well-maintained |
| Styling | Tailwind classes shipped | Lighter bundle; consumer provides Tailwind |
| Pending changes | Map per row | O(1) lookups, no re-render of other rows |
| Row memoization | React.memo on TableRow | Only re-render rows with changes |
| Debounced filtering | 300ms delay | Avoids re-filter on every keystroke |
| Monorepo | Turborepo + PNPM | Fast caching, parallel builds |

## Known Limitations

- Editing is per-cell; no bulk edit mode
- Column resize/responsive behavior not implemented
- No keyboard navigation between rows (only Enter/Escape/Tab within a cell)
- Virtual scroll requires a fixed row height (53px)
- Filtering is case-insensitive substring match only
