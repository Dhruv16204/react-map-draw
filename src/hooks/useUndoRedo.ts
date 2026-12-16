import { useState, useCallback, useEffect } from 'react'

type UseUndoRedoOptions = {
  enableKeyboard?: boolean
}

type UseUndoRedoReturn<T> = {
  state: T
  push: (next: T) => void
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  reset: (initial: T) => void
}

export function useUndoRedo<T>(
  initial: T,
  { enableKeyboard = true }: UseUndoRedoOptions = {}
): UseUndoRedoReturn<T> {
  const [history, setHistory] = useState<T[]>([initial])
  const [cursor, setCursor] = useState(0)

  const push = useCallback((next: T) => {
    setHistory((h) => [...h.slice(0, cursor + 1), next])
    setCursor((c) => c + 1)
  }, [cursor])

  const undo = useCallback(() => setCursor((c) => Math.max(0, c - 1)), [])
  const redo = useCallback(() => {
    setHistory((h) => {
      setCursor((c) => Math.min(c + 1, h.length - 1))
      return h
    })
  }, [])

  const reset = useCallback((next: T) => {
    setHistory([next])
    setCursor(0)
  }, [])

  useEffect(() => {
    if (!enableKeyboard) return
    function handleKeyDown(e: KeyboardEvent) {
      const isUndo = (e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey
      const isRedo = (e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey
      if (isUndo) { e.preventDefault(); undo() }
      else if (isRedo) { e.preventDefault(); redo() }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enableKeyboard, undo, redo])

  return {
    state: history[cursor] ?? initial,
    push, undo, redo, reset,
    canUndo: cursor > 0,
    canRedo: cursor < history.length - 1,
  }
}
