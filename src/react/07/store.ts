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
  recalc: () => void
}

export function formatDisplayNumber(n: number): string {
  if (Number.isInteger(n)) return String(n)
  const s = n.toPrecision(12)
  return String(Number.parseFloat(s))
}

export const useSheetStore = create<SheetStoreState>((set, get) => ({
  cells: {
    A1: '10',
    B1: '20',
    C1: '30',
    A2: '5',
    B2: '15',
    C2: '25',
    A3: '=A1+B1',
    B3: '=SUM(A1:C1)',
    C3: '=A1*B2',
    A4: '=AVG(A1:A2)',
    B4: '=MAX(A1:C2)',
    C4: '=A3+B3',
  },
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

  recalc: () => {
    const { cells } = get()
    const nextComputed: Record<string, ComputedCell> = {}
    const formulaCells = ALL_ADDRESSES.filter((a) => (cells[a] ?? '').startsWith('='))

    const numericFor = (addr: string): number => {
      const raw = cells[addr] ?? ''
      if (!raw.startsWith('=')) {
        const t = raw.trim()
        if (t === '') return 0
        const n = Number(t)
        return Number.isFinite(n) ? n : 0
      }
      const c = nextComputed[addr]
      if (!c || c.kind === 'err') return 0
      return c.value
    }

    for (const addr of formulaCells) {
      const body = (cells[addr] ?? '').slice(1).trim()
      const res = evaluateFormula(body, numericFor)
      if (res.ok === false) {
        nextComputed[addr] = { kind: 'err', message: res.error }
      } else {
        nextComputed[addr] = { kind: 'num', value: res.value }
      }
    }
    set({ computed: nextComputed })
  },
}))
