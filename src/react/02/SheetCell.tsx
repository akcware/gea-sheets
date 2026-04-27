import { useStoreWithEqualityFn } from 'zustand/traditional'
import { useSheetStore, type ComputedCell } from './store'
import { getSubscriptionMode } from './demo/config'
import { incReact } from './demo/casualties-panel'

function eqComputed(a: ComputedCell | undefined, b: ComputedCell | undefined): boolean {
  if (a === undefined && b === undefined) return true
  if (a === undefined || b === undefined) return false
  return a === b
}

function SheetCellNaive({ address }: { address: string }) {
  incReact('SheetCell')
  const cellRaw = useSheetStore(s => s.cells[address] ?? '')
  return (
    <td className="sheet-cell" data-address={address} tabIndex={-1}>
      <span className="sheet-cell-value pointer-events-none">{cellRaw}</span>
    </td>
  )
}

function SheetCellInner({ address, cellRaw }: { address: string; cellRaw: string }) {
  incReact('SheetCell')
  return (
    <td className="sheet-cell" data-address={address} tabIndex={-1}>
      <span className="sheet-cell-value pointer-events-none">{cellRaw}</span>
    </td>
  )
}

function SheetCellCurrent({ address }: { address: string }) {
  const cellRaw = useSheetStore(s => s.cells[address] ?? '')
  return <SheetCellInner address={address} cellRaw={cellRaw} />
}

function SheetCellFixed({ address }: { address: string }) {
  const cellRaw = useSheetStore(s => s.cells[address] ?? '')
  return <SheetCellInner address={address} cellRaw={cellRaw} />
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
