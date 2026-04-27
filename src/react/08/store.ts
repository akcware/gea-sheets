import { create } from 'zustand'
import { COLS, ROWS, formatAddress, evaluateFormula, parseAddress } from '../../shared/formula'

export const COL_LABELS = Array.from({ length: COLS }, (_, i) => String.fromCharCode(65 + i))
export const ROW_LABELS = Array.from({ length: ROWS }, (_, i) => i + 1)

function allAddresses(): string[] {
  const out: string[] = []
  for (let r = 1; r <= ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      out.push(formatAddress(c, r))
    }
  }
  return out
}

const ALL_ADDRESSES = allAddresses()

export type ComputedCell = { kind: 'num'; value: number } | { kind: 'err'; message: string }

export interface SheetStoreState {
  cells: Record<string, string>
  computed: Record<string, ComputedCell>
  activeAddress: string | null
  barDraft: string
  select: (address: string) => void
  moveSelection: (deltaCol: number, deltaRow: number) => void
  setCellRaw: (address: string, raw: string) => void
  setBarDraft: (value: string) => void
  commitBar: () => void
  recalc: () => void
}

function getNumericForEval(cells: Record<string, string>, addr: string): number {
  const raw = cells[addr] ?? ''
  if (!raw.startsWith('=')) {
    const t = raw.trim()
    if (t === '') return 0
    const n = Number(t)
    return Number.isFinite(n) ? n : 0
  }
  return 0
}

export function formatDisplayNumber(n: number): string {
  if (Number.isInteger(n)) return String(n)
  const s = n.toPrecision(12)
  return String(Number.parseFloat(s))
}

export const useSheetStore = create<SheetStoreState>((set, get) => ({
  cells: {},
  computed: {},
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
    const { activeAddress, recalc } = get()
    set((s) => {
      const next = { ...s.cells, [address]: raw }
      const barDraft = activeAddress === address ? raw : s.barDraft
      return { cells: next, barDraft }
    })
    recalc()
  },

  setBarDraft: (value) => set({ barDraft: value }),

  commitBar: () => {
    const { activeAddress, barDraft, recalc } = get()
    if (!activeAddress) return
    let draft = barDraft
    if (typeof document !== 'undefined') {
      const el = document.querySelector('.formula-bar-input') as HTMLInputElement | null
      if (el) draft = el.value
    }
    set((s) => ({
      cells: { ...s.cells, [activeAddress]: draft },
      barDraft: draft,
    }))
    recalc()
  },

  recalc: () => {
    const { cells } = get()
    const formulaCells = ALL_ADDRESSES.filter((a) => (cells[a] ?? '').startsWith('='))
    const nextComputed: Record<string, ComputedCell> = {}
    for (const addr of formulaCells) {
      const body = (cells[addr] ?? '').slice(1).trim()
      const res = evaluateFormula(body, (a) => getNumericForEval(cells, a))
      if (res.ok === false) {
        nextComputed[addr] = { kind: 'err', message: res.error }
      } else {
        nextComputed[addr] = { kind: 'num', value: res.value }
      }
    }
    set({ computed: nextComputed })
  },
}))
