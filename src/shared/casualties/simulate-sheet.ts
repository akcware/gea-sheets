/**
 * Simulate 100 cell fills on the sheet.
 *
 * Two modes:
 * 1. Full editing (steps with selection + inline editing): dispatches real DOM events
 * 2. Store-direct (steps without editing): dynamic-imports the store module and calls
 *    setCell/setState directly. The dynamic import is essential for gea — it returns the
 *    reactive proxy, not the raw class instance.
 */

const COLS = 10
const ROWS = 20
const TOTAL = 100
const FILL_COLS = 5

function getSelectedCell(): HTMLTableCellElement | null {
  return document.querySelector<HTMLTableCellElement>('.sheet-cell.sheet-cell-selected')
}

function getCell(address: string): HTMLTableCellElement | null {
  return document.querySelector<HTMLTableCellElement>(`.sheet-cell[data-address="${address}"]`)
}

function getCellInput(cell?: HTMLElement): HTMLInputElement | null {
  return (
    cell?.querySelector<HTMLInputElement>('.sheet-cell-input') ??
    document.querySelector<HTMLInputElement>('.sheet-cell-selected .sheet-cell-input')
  )
}

function dispatchKeydown(target: HTMLElement, key: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true }))
}

function dispatchInputEvent(input: HTMLInputElement, value: string): void {
  const nativeSet = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  if (nativeSet) {
    nativeSet.call(input, value)
  } else {
    input.value = value
  }
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

// MessageChannel scheduling — no minimum delay clamping.
const schedCh = new MessageChannel()
let scheduledFn: (() => void) | null = null
schedCh.port1.onmessage = () => {
  const fn = scheduledFn
  scheduledFn = null
  fn?.()
}
function scheduleNext(fn: () => void): void {
  scheduledFn = fn
  schedCh.port2.postMessage(null)
}

/** Generate cell addresses in column-major order across 5 columns, then wrap and update the same block. */
function cellAddresses(count: number): string[] {
  const out: string[] = []
  for (let i = 0; i < count; i++) {
    const col = Math.floor(i / ROWS) % FILL_COLS
    const row = (i % ROWS) + 1
    if (col >= COLS) break
    out.push(`${String.fromCharCode(65 + col)}${row}`)
  }
  return out
}

/**
 * Store-direct: write 100 cells directly via the store.
 *
 * For Gea: use `window.__geaSheetStore` from the step's mount (dynamic import would bypass the proxy).
 * For React: use `window.__reactSheetStore` (the Zustand API object) so updates hit the same store as the app.
 */
function maybeRecalc(store: any): void {
  if (typeof store?.recalc === 'function') {
    store.recalc()
    return
  }
  if (typeof store?.getState === 'function') {
    const s = store.getState()
    if (typeof s?.recalc === 'function') {
      s.recalc()
    }
  }
}

async function simulateViaStore(onDone: (wallClockMs: number) => void): Promise<void> {
  const params = new URLSearchParams(location.search)
  const step = params.get('step')
  if (!step) {
    onDone(0)
    return
  }
  const [fw, num] = step.split('-')

  let store: any

  if (fw === 'gea') {
    store = (window as any).__geaSheetStore
  } else if (fw === 'react') {
    store = (window as any).__reactSheetStore
    if (!store) {
      const path = `/src/${fw}/${num}/store.ts`
      try {
        const mod = await import(/* @vite-ignore */ path)
        store = mod.default ?? mod.useSheetStore
      } catch {
        onDone(0)
        return
      }
    }
  } else {
    const path = `/src/${fw}/${num}/store.ts`
    try {
      const mod = await import(/* @vite-ignore */ path)
      store = mod.default ?? mod.useSheetStore
    } catch {
      onDone(0)
      return
    }
  }

  if (!store) {
    onDone(0)
    return
  }

  const addresses = cellAddresses(TOTAL)
  const wallStart = performance.now()

  if (typeof store.setCell === 'function') {
    for (let i = 0; i < addresses.length; i++) {
      store.setCell(addresses[i], String(i + 1))
    }
  } else if (typeof store.setCellRaw === 'function') {
    for (let i = 0; i < addresses.length; i++) {
      store.setCellRaw(addresses[i], String(i + 1))
    }
  } else if (typeof store.getState === 'function' && typeof store.getState().setCellRaw === 'function') {
    const setCellRaw = store.getState().setCellRaw as (a: string, v: string) => void
    for (let i = 0; i < addresses.length; i++) {
      setCellRaw(addresses[i], String(i + 1))
    }
  } else if (typeof store.setState === 'function') {
    for (let i = 0; i < addresses.length; i++) {
      const addr = addresses[i]
      store.setState((s: any) => ({ cells: { ...s.cells, [addr]: String(i + 1) } }))
    }
  } else {
    onDone(0)
    return
  }

  maybeRecalc(store)

  const elapsed = performance.now() - wallStart
  scheduleNext(() => onDone(elapsed))
}

export type SimulateSheetOptions = {
  /** When true, skip DOM editing and write via the store only (metrics / special cases). */
  preferStore?: boolean
}

/**
 * Full simulation via DOM events (for steps with editing support).
 */
function simulateWithEditing(onDone: (wallClockMs: number) => void): void {
  const addresses = cellAddresses(TOTAL)
  let n = 0
  const wallStart = performance.now()

  const step = (): void => {
    if (n >= addresses.length) {
      scheduleNext(() => onDone(performance.now() - wallStart))
      return
    }

    const td = getCell(addresses[n]) ?? getSelectedCell()
    if (!td) {
      scheduleNext(() => onDone(performance.now() - wallStart))
      return
    }

    td.click()
    td.focus()
    const text = String(n + 1)
    dispatchKeydown(td, text[0])

    queueMicrotask(() => {
      const input = getCellInput(td)
      if (!input) {
        scheduleNext(() => onDone(performance.now() - wallStart))
        return
      }

      if (text.length > 1) {
        dispatchInputEvent(input, text)
      }

      queueMicrotask(() => {
        const inp = getCellInput()
        if (inp) {
          dispatchKeydown(inp, 'Enter')
        }

        n += 1
        scheduleNext(step)
      })
    })
  }

  scheduleNext(step)
}

export function simulateSheet(onDone?: (wallClockMs: number) => void, options?: SimulateSheetOptions): void {
  const done = onDone ?? (() => {})

  if (options?.preferStore) {
    void simulateViaStore(done)
    return
  }

  const selected = getSelectedCell()
  if (!selected) {
    simulateViaStore(done)
    return
  }

  // Probe editing
  selected.focus()
  dispatchKeydown(selected, '1')

  queueMicrotask(() => {
    const input = getCellInput()
    if (input) {
      dispatchKeydown(input, 'Escape')
      queueMicrotask(() => simulateWithEditing(done))
    } else {
      simulateViaStore(done)
    }
  })
}
