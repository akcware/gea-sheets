import { Store } from '@geajs/core'
import { COLS, ROWS } from '../../shared/formula'

export const COL_LABELS = Array.from({ length: COLS }, (_, i) => String.fromCharCode(65 + i))
export const ROW_LABELS = Array.from({ length: ROWS }, (_, i) => i + 1)

export class SheetStore extends Store {
  cells: Record<string, string> = {
    A1: 'Hello',
    B1: 'World',
    A2: '42',
    B2: '3.14',
    C1: 'Price',
    C2: '9.99',
    A3: 'Gea',
    B3: 'is',
    C3: 'reactive',
  }


  setCell(address: string, value: string): void {
    this.cells = { ...this.cells, [address]: value }
  }
}

export default new SheetStore()
