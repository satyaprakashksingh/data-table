# Advanced Editable Data Table

## Project Overview

A reusable React data table component with inline editing, sorting, filtering, pagination, and virtual scrolling for handling 10,000+ rows efficiently.

## Tech Stack

| Layer | Choice |
|-------|--------|
| **Framework** | React 18 + TypeScript |
| **Monorepo** | Turborepo + PNPM workspaces |
| **Build** | Vite |
| **Virtualization** | `@tanstack/react-virtual` |
| **Styling** | Tailwind CSS v3 (shipped as classes, consumer provides Tailwind) |
| **State** | React Context + `useReducer` |
| **Testing** | Vitest + Testing Library |

## Project Structure

```
data-table/
├── apps/
│   └── demo/              ← Vite + React demo consuming the library
│       ├── src/
│       │   ├── App.tsx
│       │   └── main.tsx
│       ├── index.html
│       └── package.json
├── packages/
│   └── core/              ← The @data-table/core reusable library
│       ├── src/
│       │   ├── components/DataTable/
│       │   │   ├── DataTable.tsx
│       │   │   ├── DataTable.types.ts
│       │   │   ├── TableRow.tsx
│       │   │   ├── TableCell.tsx
│       │   │   ├── VirtualTableBody.tsx
│       │   │   ├── TableHeader.tsx
│       │   │   ├── TableToolbar.tsx
│       │   │   ├── Pagination.tsx
│       │   │   └── FilterPopover.tsx
│       │   ├── context/
│       │   │   └── TableContext.tsx
│       │   ├── hooks/
│       │   │   ├── useTableReducer.ts
│       │   │   ├── useUnsavedChanges.ts
│       │   │   └── useDebounce.ts
│       │   ├── utils/
│       │   │   ├── generateData.ts
│       │   │   ├── sortData.ts
│       │   │   ├── filterData.ts
│       │   │   └── exportCSV.ts
│       │   ├── __tests__/
│       │   │   ├── DataTable.test.tsx
│       │   │   ├── TableRow.test.tsx
│       │   │   ├── sortData.test.ts
│       │   │   └── exportCSV.test.ts
│       │   └── index.ts
│       ├── tailwind.config.js
│       ├── postcss.config.js
│       └── package.json
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
├── tailwind.config.js
├── vitest.config.ts
├── .gitignore
└── README.md
```

## Architecture

### Component Tree

```
App
 └─ TableProvider (Context + useReducer)
     └─ DataTable
         ├─ TableToolbar
         │   ├─ SearchInput
         │   ├─ Column Filters
         │   ├─ ClearFiltersButton
         │   └─ ExportCSVButton
         ├─ TableHeader (multi-column sort)
         ├─ VirtualTableBody (@tanstack/react-virtual)
         │   └─ TableRow (React.memo)
         │       └─ TableCell (edit/display toggle)
         ├─ Pagination (fallback, toggleable)
         └─ UnsavedChangesBanner
```

### Data Flow

```
generateMockData(10000) → Context state (rows[])
                                  ↓
Pending changes: Map<rowId, Map<field, value>>
                                  ↓
Save → commit pending → update rows[]
Cancel → discard pending for that row
Undo → revert row to last committed snapshot
```

### State Shape

```ts
interface TableState {
  rows: RowData[]
  originalRows: RowData[]
  pendingChanges: Map<number, Partial<RowData>>
  savedChanges: Map<number, Partial<RowData>>
  sortConfig: SortConfig[]
  filters: FilterConfig
  pagination: { page: number; pageSize: number }
  useVirtualization: boolean
  editedRows: Set<number>
}
```

## Public API

```tsx
interface ColumnDef<T> {
  key: keyof T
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
  pageSize?: number
  virtualizeThreshold?: number   // default 1000
  enableExport?: boolean
}
```

## Performance Strategy

- **Virtual scrolling**: ~30 DOM nodes rendered regardless of total rows
- **React.memo on TableRow**: only re-render rows with changes
- **useMemo on sorted/filtered data**: computed only when deps change
- **Debounced filter input**: 300ms delay
- **Pending changes in Map**: O(1) lookups, no re-render of other rows

## Editable Row UX

| Action | Behavior |
|--------|----------|
| Click field | Enter edit mode |
| Enter / Tab | Save change to pending |
| Escape | Cancel edit for current cell |
| Save button | Commit all pending for row |
| Cancel button | Discard all pending for row |
| Undo button | Revert to last committed state |

## Implementation Order

1. Root configs (pnpm-workspace, turbo, tsconfig, tailwind, vite, vitest)
2. `packages/core` — types, context, reducer
3. `packages/core` — utils (sort, filter, CSV, generateData)
4. `packages/core` — TableCell, TableRow
5. `packages/core` — DataTable shell + VirtualTableBody + Pagination
6. `packages/core` — Toolbar, Filters, Header
7. `packages/core` — Unsaved changes hook
8. `apps/demo` — Demo app
9. Tests
10. README

## Decisions Log

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Monorepo tool | Turborepo + PNPM | Fast caching, parallel builds, industry standard |
| Styling strategy | Ship Tailwind classes | Consumer provides Tailwind; lighter bundle |
| Virtualization | @tanstack/react-virtual | Modern, no wrapper DOM, maintained |
| State management | Context + useReducer | Built-in, no extra deps, sufficient scope |
| Build tool | Vite | Fast HMR, simple config |
| Testing | Vitest + RTL | Vite-native, fast |
