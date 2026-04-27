import { Store } from '@geajs/core'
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

export function formatDisplayNumber(n: number): string {
  if (Number.isInteger(n)) return String(n)
  const s = n.toPrecision(12)
  return String(Number.parseFloat(s))
}

/** Step 7: adds formula evaluation (computed + recalc) on top of steps 1–6. */
export class SheetStore extends Store {
  cells: Record<string, string> = {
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
  }
  computed: Record<string, { kind: 'num'; value: number } | { kind: 'err'; message: string }> = {}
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
    this.recalc()
  }

  setBarDraft(value: string): void {
    this.barDraft = value
  }

  getNumericForEval(addr: string): number {
    const raw = this.cells[addr] ?? ''
    if (!raw.startsWith('=')) {
      const t = raw.trim()
      if (t === '') return 0
      const n = Number(t)
      return Number.isFinite(n) ? n : 0
    }
    const c = this.computed[addr]
    if (!c || c.kind === 'err') return 0
    return c.value
  }

  recalc(): void {
    const computed = this.computed
    const formulaSet = new Set(ALL_ADDRESSES.filter((a) => (this.cells[a] ?? '').startsWith('=')))

    for (const key of Object.keys(computed)) {
      if (!formulaSet.has(key)) delete computed[key]
    }

    if (formulaSet.size === 0) return

    for (const addr of formulaSet) {
      const body = (this.cells[addr] ?? '').slice(1).trim()
      const res = evaluateFormula(body, (a) => this.getNumericForEval(a))
      if (res.ok === false) {
        const prev = computed[addr]
        if (!prev || prev.kind !== 'err' || prev.message !== res.error) {
          computed[addr] = { kind: 'err', message: res.error }
        }
      } else {
        const prev = computed[addr]
        if (!prev || prev.kind !== 'num' || prev.value !== res.value) {
          computed[addr] = { kind: 'num', value: res.value }
        }
      }
    }
  }
}

export default new SheetStore()
