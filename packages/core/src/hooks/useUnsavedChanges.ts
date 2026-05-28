import { useEffect } from 'react'

export function useUnsavedChanges(hasUnsaved: boolean): void {
  useEffect(() => {
    if (!hasUnsaved) return

    function handler(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = ''
    }

    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [hasUnsaved])
}
