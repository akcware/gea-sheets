import { useCallback, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import { useStoreWithEqualityFn } from 'zustand/traditional'
import { formatDisplayNumber, sameComputedCell, useSheetStore, type ComputedCell } from './store'
import { getSubscriptionMode } from './demo/config'
import { incReact } from './demo/casualties-panel'

function eqComputed(a: ComputedCell | undefined, b: ComputedCell | undefined): boolean {
  if (a === undefined && b === undefined) return true
  if (a === undefined || b === undefined) return false
  return sameComputedCell(a, b)
}

/** Subscribes to entire store — beginner pattern. */
function SheetCellNaive({ address }: { address: string }) {
  incReact('SheetCell')
  const store = useSheetStore()
  const [editing, setEditing] = useState(false)
  const [editBuffer, setEditBuffer] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)
  const tdRef = useRef<HTMLTableCellElement | null>(null)

  const selected = store.activeAddress === address
  const cellRaw = store.cells[address] ?? ''
  const computed = store.computed[address]
  const { select, moveSelection, setBarDraft, setCellRaw } = store

  const startEdit = useCallback((): void => {
    if (editing) return
    setEditing(true)
    const buf = useSheetStore.getState().cells[address] ?? ''
    setEditBuffer(buf)
    queueMicrotask(() => {
      inputRef.current?.focus()
      inputRef.current?.setSelectionRange(buf.length, buf.length)
    })
  }, [address, editing])

  const beginEditFromKey = useCallback(
    (key: string): void => {
      if (editing) return
      setEditing(true)
      queueMicrotask(() => {
        inputRef.current?.focus()
        inputRef.current?.setSelectionRange(1, 1)
      })
      setEditBuffer(key)
      setBarDraft(key)
    },
    [editing, setBarDraft]
  )

  const handleCellClick = (): void => {
    select(address)
    queueMicrotask(() => tdRef.current?.focus())
  }

  const handleCellDblClick = (e: MouseEvent): void => {
    e.preventDefault()
    startEdit()
  }

  const handleCellKeyDown = (e: KeyboardEvent): void => {
    if (editing) return
    if (e.ctrlKey || e.metaKey || e.altKey) return
    e.preventDefault()
    const key = e.key
    if (key === 'ArrowUp') {
      moveSelection(0, -1)
      return
    }
    if (key === 'ArrowDown') {
      moveSelection(0, 1)
      return
    }
    if (key === 'ArrowLeft') {
      moveSelection(-1, 0)
      return
    }
    if (key === 'ArrowRight') {
      moveSelection(1, 0)
      return
    }
    if (key === 'Enter') {
      startEdit()
      return
    }
    if (key === 'F2') {
      startEdit()
      return
    }
    if (key.length === 1) beginEditFromKey(key)
  }

  const commitEdit = (): void => {
    if (!editing) return
    setCellRaw(address, editBuffer)
    setEditing(false)
    moveSelection(0, 1)
  }

  const cancelEdit = (): void => {
    setEditing(false)
    const raw = useSheetStore.getState().cells[address] ?? ''
    setEditBuffer(raw)
    setBarDraft(raw)
    queueMicrotask(() => tdRef.current?.focus())
  }

  const handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter') commitEdit()
    if (e.key === 'Escape') cancelEdit()
    e.stopPropagation()
  }

  const handleInput = (e: { currentTarget: HTMLInputElement }): void => {
    const v = e.currentTarget.value
    setEditBuffer(v)
    setBarDraft(v)
  }

  const displayValue = (() => {
    const raw = cellRaw
    if (!raw.startsWith('=')) return raw
    const c = computed
    if (!c) return ''
    if (c.kind === 'err') return c.message
    return formatDisplayNumber(c.value)
  })()

  return (
    <td
      ref={tdRef}
      className={`sheet-cell ${selected ? 'sheet-cell-selected' : ''}`}
      data-address={address}
      tabIndex={selected ? 0 : -1}
      onClick={handleCellClick}
      onDoubleClick={handleCellDblClick}
      onKeyDown={handleCellKeyDown}
    >
      {editing ? (
        <input
          ref={inputRef}
          className="sheet-cell-input"
          type="text"
          value={editBuffer}
          onInput={handleInput}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <span className="sheet-cell-value pointer-events-none">{displayValue}</span>
      )}
    </td>
  )
}

interface SheetCellInnerProps {
  address: string
  selected: boolean
  cellRaw: string
  computed: ComputedCell | undefined
}

function SheetCellInner({ address, selected, cellRaw, computed }: SheetCellInnerProps) {
  incReact('SheetCell')
  const [editing, setEditing] = useState(false)
  const [editBuffer, setEditBuffer] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)
  const tdRef = useRef<HTMLTableCellElement | null>(null)

  const select = useSheetStore(s => s.select)
  const moveSelection = useSheetStore(s => s.moveSelection)
  const setBarDraft = useSheetStore(s => s.setBarDraft)
  const setCellRaw = useSheetStore(s => s.setCellRaw)

  const startEdit = useCallback((): void => {
    if (editing) return
    setEditing(true)
    const buf = useSheetStore.getState().cells[address] ?? ''
    setEditBuffer(buf)
    queueMicrotask(() => {
      inputRef.current?.focus()
      inputRef.current?.setSelectionRange(buf.length, buf.length)
    })
  }, [address, editing])

  const beginEditFromKey = useCallback(
    (key: string): void => {
      if (editing) return
      setEditing(true)
      queueMicrotask(() => {
        inputRef.current?.focus()
        inputRef.current?.setSelectionRange(1, 1)
      })
      setEditBuffer(key)
      setBarDraft(key)
    },
    [editing, setBarDraft]
  )

  const handleCellClick = (): void => {
    select(address)
    queueMicrotask(() => tdRef.current?.focus())
  }

  const handleCellDblClick = (e: MouseEvent): void => {
    e.preventDefault()
    startEdit()
  }

  const handleCellKeyDown = (e: KeyboardEvent): void => {
    if (editing) return
    if (e.ctrlKey || e.metaKey || e.altKey) return

    e.preventDefault()

    const key = e.key
    if (key === 'ArrowUp') {
      moveSelection(0, -1)
      return
    }
    if (key === 'ArrowDown') {
      moveSelection(0, 1)
      return
    }
    if (key === 'ArrowLeft') {
      moveSelection(-1, 0)
      return
    }
    if (key === 'ArrowRight') {
      moveSelection(1, 0)
      return
    }

    if (key === 'Enter') {
      startEdit()
      return
    }
    if (key === 'F2') {
      startEdit()
      return
    }
    if (key.length === 1) {
      beginEditFromKey(key)
    }
  }

  const commitEdit = (): void => {
    if (!editing) return
    setCellRaw(address, editBuffer)

    setEditing(false)

    moveSelection(0, 1)
  }

  const cancelEdit = (): void => {
    setEditing(false)
    const raw = useSheetStore.getState().cells[address] ?? ''
    setEditBuffer(raw)
    setBarDraft(raw)
    queueMicrotask(() => tdRef.current?.focus())
  }

  const handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter') commitEdit()
    if (e.key === 'Escape') cancelEdit()
    e.stopPropagation()
  }

  const handleInput = (e: { currentTarget: HTMLInputElement }): void => {
    const v = e.currentTarget.value
    setEditBuffer(v)
    setBarDraft(v)
  }

  const displayValue = (() => {
    const raw = cellRaw
    if (!raw.startsWith('=')) return raw
    const c = computed
    if (!c) return ''
    if (c.kind === 'err') return c.message
    return formatDisplayNumber(c.value)
  })()

  return (
    <td
      ref={tdRef}
      className={`sheet-cell ${selected ? 'sheet-cell-selected' : ''}`}
      data-address={address}
      tabIndex={selected ? 0 : -1}
      onClick={handleCellClick}
      onDoubleClick={handleCellDblClick}
      onKeyDown={handleCellKeyDown}
    >
      {editing ? (
        <input
          ref={inputRef}
          className="sheet-cell-input"
          type="text"
          value={editBuffer}
          onInput={handleInput}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <span className="sheet-cell-value pointer-events-none">{displayValue}</span>
      )}
    </td>
  )
}

/** “Current” Zustand style: shared `activeAddress` selector. */
function SheetCellCurrent({ address }: { address: string }) {
  const activeAddress = useSheetStore(s => s.activeAddress)
  const selected = activeAddress === address
  const cellRaw = useSheetStore(s => s.cells[address] ?? '')
  const computed = useStoreWithEqualityFn(useSheetStore, s => s.computed[address], Object.is)
  return <SheetCellInner address={address} selected={selected} cellRaw={cellRaw} computed={computed} />
}

/** Optimized selection: boolean selector per cell. */
function SheetCellFixed({ address }: { address: string }) {
  const selected = useSheetStore(s => s.activeAddress === address)
  const cellRaw = useSheetStore(s => s.cells[address] ?? '')
  const computed = useStoreWithEqualityFn(useSheetStore, s => s.computed[address], eqComputed)
  return <SheetCellInner address={address} selected={selected} cellRaw={cellRaw} computed={computed} />
}

function SheetCellOptimized({ address }: { address: string }) {
  const mode = getSubscriptionMode()
  if (mode === 'fixed') return <SheetCellFixed address={address} />
  return <SheetCellCurrent address={address} />
}

export function SheetCell({ address }: { address: string }) {
  const mode = getSubscriptionMode()
  if (mode === 'naive') {
    return <SheetCellNaive address={address} />
  }
  return <SheetCellOptimized address={address} />
}
