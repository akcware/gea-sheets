/**
 * Capture-phase event listener timing for sheet demos.
 *
 * Registers a **capturing** listener on `.sheet-editor` for `keydown`, `click`, and `input`.
 * On every event we snapshot `performance.now()`, then schedule a `queueMicrotask` to take
 * a second reading. The elapsed time covers synchronous event handler work (store mutations,
 * Gea DOM patching, microtask follow-ups). Note: React 18 defers reconciliation to a
 * MessageChannel callback, so this metric captures handler cost only for React. The "Fill
 * 100 cells" wall-clock timer provides a fair end-to-end comparison between frameworks.
 *
 * A depth counter prevents double-counting when one event synchronously triggers another
 * (e.g. Enter commits edit → fires blur → fires focusin on next cell).
 */

const SHEET_EVENTS = ['keydown', 'click', 'input'] as const

let depth = 0

export function startSheetEventTiming(
  record: (lastMs: number, cumulativeMs: number) => void,
  initialCumulativeMs = 0,
): void {
  let cumulativeMs = initialCumulativeMs

  const handler = (): void => {
    if (depth > 0) return
    depth += 1
    const start = performance.now()

    queueMicrotask(() => {
      const elapsed = performance.now() - start
      cumulativeMs += elapsed
      record(elapsed, cumulativeMs)
      depth -= 1
    })
  }

  const attach = (): void => {
    const root = document.querySelector('.sheet-editor')
    if (!root) {
      requestAnimationFrame(attach)
      return
    }
    for (const ev of SHEET_EVENTS) {
      root.addEventListener(ev, handler, { capture: true })
    }
  }

  attach()
}
