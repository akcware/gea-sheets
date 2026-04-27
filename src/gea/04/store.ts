import { Store } from '@geajs/core'
import { COLS, ROWS, parseAddress } from '../../shared/formula'

export const COL_LABELS = Array.from({ length: COLS }, (_, i) => String.fromCharCode(65 + i))
export const ROW_LABELS = Array.from({ length: ROWS }, (_, i) => i + 1)

/** Step 4: inline editing — raw text only; no arrow nav (step 5) or formulas (step 7). */
export class SheetStore extends Store {
  cells: Record<string, string> = {}
  activeAddress: string | null = null

  select(address: string): void {
    if (!parseAddress(address)) return
    this.activeAddress = address
  }

  setCellRaw(address: string, raw: string): void {
    if (!parseAddress(address)) return
    this.cells[address] = raw
  }
}

export default new SheetStore()
