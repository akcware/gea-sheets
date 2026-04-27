import { create } from 'zustand'
import { COLS, ROWS } from '../../shared/formula'

export const COL_LABELS = Array.from({ length: COLS }, (_, i) => String.fromCharCode(65 + i))
export const ROW_LABELS = Array.from({ length: ROWS }, (_, i) => i + 1)

export interface SheetStoreState {
  cells: Record<string, string>
}

export const useSheetStore = create<SheetStoreState>(() => ({
  cells: {
    A1: 'Hello',
    B1: 'World',
    A2: '42',
    B2: '3.14',
    C1: 'Price',
    C2: '9.99',
    A3: 'React',
    B3: 'with',
    C3: 'Zustand',
  },
}))
