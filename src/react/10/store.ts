import { create } from 'zustand'
import { COLS, ROWS, formatAddress, collectDependencies, evaluateFormula, parseAddress } from '../../shared/formula'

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

function formulaBody(raw: string): string {
  if (!raw.startsWith('=')) return ''
  return raw.slice(1).trim()
}

export type ComputedCell = { kind: 'num'; value: number } | { kind: 'err'; message: string }

export function sameComputedCell(a: ComputedCell | undefined, b: ComputedCell): boolean {
  if (!a || a.kind !== b.kind) return false
  if (a.kind === 'num' && b.kind === 'num') return a.value === b.value
  if (a.kind === 'err' && b.kind === 'err') return a.message === b.message
  return false
}

function topologicalFormulaOrder(formulaCells: string[], getBody: (addr: string) => string): string[] | null {
  const formulaSet = new Set(formulaCells)
  const inDegree = new Map<string, number>()
  const adj = new Map<string, string[]>()

  for (const c of formulaCells) {
    inDegree.set(c, 0)
    adj.set(c, [])
  }

  for (const c of formulaCells) {
    const body = getBody(c)
    const deps = collectDependencies(body)
    for (const d of deps) {
      if (formulaSet.has(d)) {
        inDegree.set(c, (inDegree.get(c) ?? 0) + 1)
        if (!adj.has(d)) adj.set(d, [])
        adj.get(d)!.push(c)
      }
    }
  }

  const queue: string[] = []
  for (const c of formulaCells) {
    if (inDegree.get(c) === 0) queue.push(c)
  }

  const order: string[] = []
  while (queue.length) {
    const u = queue.shift()!
    order.push(u)
    for (const v of adj.get(u) ?? []) {
      const nd = (inDegree.get(v) ?? 0) - 1
      inDegree.set(v, nd)
      if (nd === 0) queue.push(v)
    }
  }

  if (order.length !== formulaCells.length) return null
  return order
}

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

function getNumericForEvalWith(
  cells: Record<string, string>,
  partial: Record<string, ComputedCell>,
  addr: string,
): number {
  const raw = cells[addr] ?? ''
  if (!raw.startsWith('=')) {
    const t = raw.trim()
    if (t === '') return 0
    const n = Number(t)
    return Number.isFinite(n) ? n : 0
  }
  const c = partial[addr]
  if (!c || c.kind === 'err') return 0
  return c.value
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
    const { cells, computed: prevComputed } = get()
    const formulaCells = ALL_ADDRESSES.filter((a) => (cells[a] ?? '').startsWith('='))
    const getBodyFn = (addr: string) => formulaBody(cells[addr] ?? '')

    const nextComputed: Record<string, ComputedCell> = {}

    const order = topologicalFormulaOrder(formulaCells, getBodyFn)
    if (order === null) {
      for (const addr of formulaCells) {
        const next = { kind: 'err', message: '#CIRC!' } as const
        nextComputed[addr] = sameComputedCell(prevComputed[addr], next) ? prevComputed[addr]! : next
      }
      set({ computed: nextComputed })
      return
    }

    for (const addr of order) {
      const body = getBodyFn(addr)
      const res = evaluateFormula(body, (a) => getNumericForEvalWith(cells, nextComputed, a))
      if (res.ok === false) {
        const next = { kind: 'err', message: res.error } as const
        nextComputed[addr] = sameComputedCell(prevComputed[addr], next) ? prevComputed[addr]! : next
      } else {
        const next = { kind: 'num', value: res.value } as const
        nextComputed[addr] = sameComputedCell(prevComputed[addr], next) ? prevComputed[addr]! : next
      }
    }

    set({ computed: nextComputed })
  },
}))
