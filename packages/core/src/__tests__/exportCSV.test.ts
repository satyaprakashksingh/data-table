import { describe, it, expect, vi, beforeEach } from 'vitest'
import { exportToCSV } from '../utils/exportCSV'
import type { RowData } from '../components/DataTable/DataTable.types'

describe('exportToCSV', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('does nothing with empty data', () => {
    const spy = vi.spyOn(document.body, 'appendChild')
    exportToCSV([])
    expect(spy).not.toHaveBeenCalled()
  })

  it('creates and clicks a download link', () => {
    const data: RowData[] = [
      { id: 1, name: 'Alice', salary: 50000 },
    ]

    URL.createObjectURL = vi.fn(() => 'blob:test')
    URL.revokeObjectURL = vi.fn()

    const clickSpy = vi.fn()
    vi.spyOn(document, 'createElement').mockReturnValue({
      href: '',
      download: '',
      click: clickSpy,
    } as unknown as HTMLAnchorElement)

    const appendSpy = vi.spyOn(document.body, 'appendChild').mockReturnValue({} as Node)
    const removeSpy = vi.spyOn(document.body, 'removeChild').mockReturnValue({} as Node)

    exportToCSV(data, 'test.csv')

    expect(clickSpy).toHaveBeenCalled()
    expect(appendSpy).toHaveBeenCalled()
    expect(removeSpy).toHaveBeenCalled()
  })

  it('generates correct CSV content', () => {
    const data: RowData[] = [
      { id: 1, name: 'Alice', salary: 50000 },
      { id: 2, name: 'Bob', salary: 60000 },
    ]

    let capturedBlob: Blob | undefined
    URL.createObjectURL = vi.fn((blob: Blob) => {
      capturedBlob = blob
      return 'blob:test'
    })
    URL.revokeObjectURL = vi.fn()

    vi.spyOn(document, 'createElement').mockReturnValue({
      href: '',
      download: '',
      click: vi.fn(),
    } as unknown as HTMLAnchorElement)
    vi.spyOn(document.body, 'appendChild').mockReturnValue({} as Node)
    vi.spyOn(document.body, 'removeChild').mockReturnValue({} as Node)

    exportToCSV(data)

    expect(capturedBlob).toBeDefined()

    const reader = new FileReader()
    const textPromise = new Promise<string>((resolve) => {
      reader.onload = () => resolve(reader.result as string)
    })
    reader.readAsText(capturedBlob!)

    return textPromise.then((csv) => {
      const lines = csv.trim().split('\n')
      expect(lines[0]).toBe('id,name,salary')
      expect(lines[1]).toBe('1,Alice,50000')
      expect(lines[2]).toBe('2,Bob,60000')
    })
  })

  it('escapes commas and quotes in CSV values', () => {
    const data: RowData[] = [
      { id: 1, name: 'Alice, J.', comment: 'He said "hello"' },
    ]

    let capturedBlob: Blob | undefined
    URL.createObjectURL = vi.fn((blob: Blob) => {
      capturedBlob = blob
      return 'blob:test'
    })
    URL.revokeObjectURL = vi.fn()

    vi.spyOn(document, 'createElement').mockReturnValue({
      href: '',
      download: '',
      click: vi.fn(),
    } as unknown as HTMLAnchorElement)
    vi.spyOn(document.body, 'appendChild').mockReturnValue({} as Node)
    vi.spyOn(document.body, 'removeChild').mockReturnValue({} as Node)

    exportToCSV(data)

    expect(capturedBlob).toBeDefined()

    const reader = new FileReader()
    const textPromise = new Promise<string>((resolve) => {
      reader.onload = () => resolve(reader.result as string)
    })
    reader.readAsText(capturedBlob!)

    return textPromise.then((csv) => {
      expect(csv).toContain('"Alice, J."')
      expect(csv).toContain('"He said ""hello"""')
    })
  })
})
