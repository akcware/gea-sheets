import { Store } from '@geajs/core'
import { COLS, ROWS, formatAddress, parseAddress } from '../../shared/formula'

export const COL_LABELS = Array.from({ length: COLS }, (_, i) => String.fromCharCode(65 + i))
export const ROW_LABELS = Array.from({ length: ROWS }, (_, i) => i + 1)

/** Step 6: type-to-replace + barDraft sync; formulas still display as raw text until step 7. */
export class SheetStore extends Store {
  cells: Record<string, string> = {}
  activeAddress: string | null = null
  barDraft = ''

  select(address: string): void {
    if (!parseAddress(address)) return
    this.activeAddress = address
    this.barDraft = this.cells[address] ?? ''
  }

  moveSelection(deltaCol: number, deltaRow: number): void {
    const start = this.activeAddress ?? formatAddress(0, 1)
    const p = parseAddress(start)
    if (!p) return
    const nc = Math.max(0, Math.min(COLS - 1, p.col + deltaCol))
    const nr = Math.max(1, Math.min(ROWS, p.row + deltaRow))
    const next = formatAddress(nc, nr)
    if (next === this.activeAddress) return
    this.select(next)
  }

  setCellRaw(address: string, raw: string): void {
    if (!parseAddress(address)) return
    this.cells[address] = raw
    if (this.activeAddress === address) this.barDraft = raw
  }

  setBarDraft(value: string): void {
    this.barDraft = value
  }
}

export default new SheetStore()
