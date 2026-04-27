import { create } from 'zustand'
import { COLS, ROWS, parseAddress } from '../../shared/formula'

export const COL_LABELS = Array.from({ length: COLS }, (_, i) => String.fromCharCode(65 + i))
export const ROW_LABELS = Array.from({ length: ROWS }, (_, i) => i + 1)

export interface SheetStoreState {
  cells: Record<string, string>
  activeAddress: string | null
  select: (address: string) => void
  setCellRaw: (address: string, raw: string) => void
}

export const useSheetStore = create<SheetStoreState>((set) => ({
  cells: {},
  activeAddress: null,

  select: (address) => {
    if (!parseAddress(address)) return
    set({ activeAddress: address })
  },

  setCellRaw: (address, raw) => {
    if (!parseAddress(address)) return
    set((s) => ({
      cells: { ...s.cells, [address]: raw },
    }))
  },
}))
