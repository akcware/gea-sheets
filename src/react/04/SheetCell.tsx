import { useCallback, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import { useSheetStore } from './store'
import { getSubscriptionMode } from './demo/config'
import { incReact } from './demo/casualties-panel'

/** Step 4: inline edit only — no arrow keys (step 5) or formulas (step 7). */
function SheetCellNaive({ address }: { address: string }) {
  incReact('SheetCell')
  const store = useSheetStore()
  const [editing, setEditing] = useState(false)
  const [editBuffer, setEditBuffer] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)
  const tdRef = useRef<HTMLTableCellElement | null>(null)

  const selected = store.activeAddress === address
  const cellRaw = store.cells[address] ?? ''
  const { select, setCellRaw } = store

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
    if (key === 'Enter') {
      startEdit()
      return
    }
    if (key === 'F2') {
      startEdit()
      return
    }
  }

  const commitEdit = (): void => {
    if (!editing) return
    setCellRaw(address, editBuffer)
    setEditing(false)
  }

  const cancelEdit = (): void => {
    setEditing(false)
    const raw = useSheetStore.getState().cells[address] ?? ''
    setEditBuffer(raw)
    queueMicrotask(() => tdRef.current?.focus())
  }

  const handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter') commitEdit()
    if (e.key === 'Escape') cancelEdit()
    e.stopPropagation()
  }

  const handleInput = (e: { currentTarget: HTMLInputElement }): void => {
    setEditBuffer(e.currentTarget.value)
  }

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
        <span className="sheet-cell-value pointer-events-none">{cellRaw}</span>
      )}
    </td>
  )
}

interface SheetCellInnerProps {
  address: string
  selected: boolean
  cellRaw: string
}

function SheetCellInner({ address, selected, cellRaw }: SheetCellInnerProps) {
  incReact('SheetCell')
  const [editing, setEditing] = useState(false)
  const [editBuffer, setEditBuffer] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)
  const tdRef = useRef<HTMLTableCellElement | null>(null)

  const select = useSheetStore((s) => s.select)
  const setCellRaw = useSheetStore((s) => s.setCellRaw)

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
    if (key === 'Enter') {
      startEdit()
      return
    }
    if (key === 'F2') {
      startEdit()
      return
    }
  }

  const commitEdit = (): void => {
    if (!editing) return
    setCellRaw(address, editBuffer)
    setEditing(false)
  }

  const cancelEdit = (): void => {
    setEditing(false)
    const raw = useSheetStore.getState().cells[address] ?? ''
    setEditBuffer(raw)
    queueMicrotask(() => tdRef.current?.focus())
  }

  const handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter') commitEdit()
    if (e.key === 'Escape') cancelEdit()
    e.stopPropagation()
  }

  const handleInput = (e: { currentTarget: HTMLInputElement }): void => {
    setEditBuffer(e.currentTarget.value)
  }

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
        <span className="sheet-cell-value pointer-events-none">{cellRaw}</span>
      )}
    </td>
  )
}

function SheetCellCurrent({ address }: { address: string }) {
  const activeAddress = useSheetStore((s) => s.activeAddress)
  const selected = activeAddress === address
  const cellRaw = useSheetStore((s) => s.cells[address] ?? '')
  return <SheetCellInner address={address} selected={selected} cellRaw={cellRaw} />
}

function SheetCellFixed({ address }: { address: string }) {
  const selected = useSheetStore((s) => s.activeAddress === address)
  const cellRaw = useSheetStore((s) => s.cells[address] ?? '')
  return <SheetCellInner address={address} selected={selected} cellRaw={cellRaw} />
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
