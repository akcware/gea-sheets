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

export class SheetStore extends Store {
  cells: Record<string, string> = {}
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

  commitBar(): void {
    if (!this.activeAddress) return
    if (typeof document !== 'undefined') {
      const el = document.querySelector('.formula-bar-input') as HTMLInputElement | null
      if (el) this.barDraft = el.value
    }
    this.cells[this.activeAddress] = this.barDraft
    this.recalc()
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

    // Remove stale keys
    for (const key of Object.keys(computed)) {
      if (!formulaSet.has(key)) delete computed[key]
    }

    if (formulaSet.size === 0) return

    // Update changed values in place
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
