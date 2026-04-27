import { useRef } from 'react'
import { useStoreWithEqualityFn } from 'zustand/traditional'
import { useSheetStore } from './store'
import { getSubscriptionMode } from './demo/config'
import { incReact } from './demo/casualties-panel'

/** Step 3: click selection + focus — raw cell text only. */
function SheetCellNaive({ address }: { address: string }) {
  incReact('SheetCell')
  const store = useSheetStore()
  const tdRef = useRef<HTMLTableCellElement | null>(null)

  const selected = store.activeAddress === address
  const cellRaw = store.cells[address] ?? ''
  const { select } = store

  const handleCellClick = (): void => {
    select(address)
    queueMicrotask(() => tdRef.current?.focus())
  }

  return (
    <td
      ref={tdRef}
      className={`sheet-cell ${selected ? 'sheet-cell-selected' : ''}`}
      data-address={address}
      tabIndex={selected ? 0 : -1}
      onClick={handleCellClick}
    >
      <span className="sheet-cell-value pointer-events-none">{cellRaw}</span>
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
  const tdRef = useRef<HTMLTableCellElement | null>(null)
  const select = useSheetStore((s) => s.select)

  const handleCellClick = (): void => {
    select(address)
    queueMicrotask(() => tdRef.current?.focus())
  }

  return (
    <td
      ref={tdRef}
      className={`sheet-cell ${selected ? 'sheet-cell-selected' : ''}`}
      data-address={address}
      tabIndex={selected ? 0 : -1}
      onClick={handleCellClick}
    >
      <span className="sheet-cell-value pointer-events-none">{cellRaw}</span>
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
