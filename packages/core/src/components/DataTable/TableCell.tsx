import { useState, useEffect, useRef, type KeyboardEvent, type ChangeEvent } from 'react'
import type { ColumnDef, RowData } from './DataTable.types'

interface TableCellProps<T> {
  row: T
  column: ColumnDef<T>
  isEditing: boolean
  pendingValue: unknown
  onStartEdit: () => void
  onChange: (value: unknown) => void
  onSave: () => void
  onCancel: () => void
}

export function TableCell<T extends RowData>({
  row,
  column,
  isEditing,
  pendingValue,
  onStartEdit,
  onChange,
  onSave,
  onCancel,
}: TableCellProps<T>) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [localValue, setLocalValue] = useState(() => {
    if (pendingValue !== undefined) return String(pendingValue)
    const val = row[column.key]
    return val == null ? '' : String(val)
  })

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  useEffect(() => {
    if (!isEditing) {
      setLocalValue(() => {
        if (pendingValue !== undefined) return String(pendingValue)
        const val = row[column.key]
        return val == null ? '' : String(val)
      })
    }
  }, [isEditing, row, column.key, pendingValue])

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value
    setLocalValue(raw)
    if (column.type === 'number') {
      const parsed = raw === '' ? '' : Number(raw)
      onChange(isNaN(parsed as number) ? raw : parsed)
    } else {
      onChange(raw)
    }
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      onSave()
    } else if (e.key === 'Escape') {
      onCancel()
    } else if (e.key === 'Tab') {
      e.preventDefault()
      onSave()
    }
  }

  if (!column.editable) {
    const val = row[column.key]
    return (
      <td className="px-4 py-2.5 text-sm text-gray-700 whitespace-nowrap align-middle">
        {val == null ? '—' : String(val)}
      </td>
    )
  }

  if (isEditing) {
    return (
      <td className="px-4 py-2.5 align-middle">
        <input
          ref={inputRef}
          type={column.type === 'number' ? 'number' : 'text'}
          value={localValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={onSave}
          className="w-full px-2 py-1 text-sm border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white"
        />
      </td>
    )
  }

  const displayValue = pendingValue !== undefined ? pendingValue : row[column.key]
  return (
    <td
      className="px-4 py-2.5 text-sm text-gray-700 whitespace-nowrap align-middle cursor-pointer hover:bg-blue-50 transition-colors"
      onClick={onStartEdit}
      title="Click to edit"
    >
      {displayValue == null ? '—' : String(displayValue)}
    </td>
  )
}
