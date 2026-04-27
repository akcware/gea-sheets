import { create } from 'zustand'
import { COLS, ROWS, formatAddress, parseAddress } from '../../shared/formula'

export const COL_LABELS = Array.from({ length: COLS }, (_, i) => String.fromCharCode(65 + i))
export const ROW_LABELS = Array.from({ length: ROWS }, (_, i) => i + 1)

export interface SheetStoreState {
  cells: Record<string, string>
  activeAddress: string | null
  barDraft: string
  select: (address: string) => void
  moveSelection: (deltaCol: number, deltaRow: number) => void
  setCellRaw: (address: string, raw: string) => void
  setBarDraft: (value: string) => void
}

export const useSheetStore = create<SheetStoreState>((set, get) => ({
  cells: {},
  activeAddress: null,
  barDraft: '',

  select: (address) => {
    if (!parseAddress(address)) return
    const { cells } = get()
    set({ activeAddress: address, barDraft: cells[address] ?? '' })
  },

  moveSelection: (deltaCol, deltaRow) => {
    const { activeAddress, select } = get()
    const start = activeAddress ?? formatAddress(0, 1)
    const p = parseAddress(start)
    if (!p) return
    const nc = Math.max(0, Math.min(COLS - 1, p.col + deltaCol))
    const nr = Math.max(1, Math.min(ROWS, p.row + deltaRow))
    const next = formatAddress(nc, nr)
    if (next === activeAddress) return
    select(next)
  },

  setCellRaw: (address, raw) => {
    if (!parseAddress(address)) return
    const { activeAddress } = get()
    set((s) => {
      const nextCells = { ...s.cells, [address]: raw }
      const barDraft = activeAddress === address ? raw : s.barDraft
      return { cells: nextCells, barDraft }
    })
  },

  setBarDraft: (value) => set({ barDraft: value }),
}))
