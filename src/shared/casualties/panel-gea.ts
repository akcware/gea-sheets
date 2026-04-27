import { startSheetEventTiming } from './event-timing-sheet'
import { simulateSheet } from './simulate-sheet'

export const geaCasualties = new Map<string, number>()

export function incGea(component: string): void {
  geaCasualties.set(component, (geaCasualties.get(component) ?? 0) + 1)
}

let lastMs = 0
let cumulativeMs = 0

function recordGeaTiming(last: number, cumulative: number): void {
  lastMs = last
  cumulativeMs = cumulative
}

let domUpdates = 0
let domRemovals = 0
let domObserver: MutationObserver | null = null

function startDomObserver(): void {
  if (domObserver) return
  const root = (document.querySelector('.sheet-scroll') ?? document.getElementById('app')) as Node | null
  if (!root) return

  domObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'childList') {
        let hasRemoved = false
        let hasAdded = false
        m.removedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) hasRemoved = true
        })
        m.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) hasAdded = true
        })
        if (hasRemoved) domRemovals += 1
        if (hasAdded) domUpdates += 1
        // Count text node replacements as a single update per mutation
        if (!hasAdded && !hasRemoved && (m.addedNodes.length > 0 || m.removedNodes.length > 0)) {
          domUpdates += 1
        }
      } else if (m.type === 'attributes' || m.type === 'characterData') {
        domUpdates += 1
      }
    }
  })

  // Start observing immediately — no rAF delay
  domObserver.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    characterData: true,
  })
}

let rafId = 0
let panelEl: HTMLDivElement | null = null

function ensurePanel(showSimButton: boolean): HTMLDivElement {
  if (panelEl) return panelEl
  panelEl = document.createElement('div')
  panelEl.className = 'demo-casualties-panel'
  const simBtn = showSimButton
    ? '<button type="button" class="demo-run-sim" id="demo-gea-run-sim">Fill 100 cells</button>'
    : ''
  panelEl.innerHTML = `
    <div class="demo-casualties-inner">
      <div class="demo-metrics-header">
        <div class="demo-casualties-title">Metrics (Gea)</div>
        ${simBtn}
      </div>
      <div class="demo-metrics-sub">Evaluations (per component)</div>
      <div class="demo-casualties-rows" id="demo-gea-casualties-rows"></div>
      <div class="demo-metrics-dom" id="demo-gea-metrics-dom"></div>
      <div class="demo-casualties-total" id="demo-gea-casualties-total"></div>
      <div class="demo-casualties-time" id="demo-gea-casualties-time">
        <div class="demo-casualties-time-line" id="demo-gea-time-render"></div>
        <div class="demo-casualties-time-line" id="demo-gea-time-last"></div>
        <div class="demo-casualties-time-line" id="demo-gea-time-cum"></div>
        <div class="demo-casualties-time-line" id="demo-gea-time-wall" style="display:none"></div>
      </div>
    </div>
  `
  document.body.appendChild(panelEl)
  return panelEl
}

export function initCasualtiesPanelGea(showSimButton = false, initialRenderMs = 0): void {
  ensurePanel(showSimButton)

  if (initialRenderMs > 0) {
    cumulativeMs = initialRenderMs
  }

  if (showSimButton) {
    const btn = document.getElementById('demo-gea-run-sim')
    if (btn) {
      btn.addEventListener('click', () => {
        btn.setAttribute('disabled', '')
        btn.textContent = 'Running…'
        simulateSheet((wallClockMs) => {
          btn.textContent = 'Fill 100 cells'
          btn.removeAttribute('disabled')
          const wallEl = document.getElementById('demo-gea-time-wall')
          if (wallEl) {
            wallEl.textContent = `Fill 100 wall time: ${wallClockMs.toFixed(0)}ms`
            wallEl.style.display = ''
          }
        })
      })
    }
  }

  startSheetEventTiming(recordGeaTiming, initialRenderMs)
  startDomObserver()
  const loop = (): void => {
    rafId = requestAnimationFrame(loop)
    const rows = document.getElementById('demo-gea-casualties-rows')
    const domEl = document.getElementById('demo-gea-metrics-dom')
    const totalEl = document.getElementById('demo-gea-casualties-total')
    const timeRenderEl = document.getElementById('demo-gea-time-render')
    const timeLastEl = document.getElementById('demo-gea-time-last')
    const timeCumEl = document.getElementById('demo-gea-time-cum')
    if (!rows || !domEl || !totalEl || !timeRenderEl || !timeLastEl || !timeCumEl) return
    const entries = [...geaCasualties.entries()].sort((a, b) => b[1] - a[1])
    const grandTotal = entries.reduce((s, [, n]) => s + n, 0) || 1
    rows.innerHTML = entries
      .map(([name, n]) => {
        const bar = Math.min(24, Math.round((n / grandTotal) * 24) + 1)
        return `<div class="demo-casualties-row"><span>${escapeHtml(name)}</span><span class="demo-casualties-bar">${'█'.repeat(bar)}</span><span>${n}</span></div>`
      })
      .join('')
    domEl.textContent = `DOM · Updates: ${domUpdates} · Removals: ${domRemovals}`
    totalEl.textContent = `Total evaluations: ${grandTotal}`
    timeRenderEl.textContent = `Initial render: ${initialRenderMs.toFixed(2)}ms`
    timeLastEl.textContent = `Last interaction: ${lastMs.toFixed(2)}ms`
    timeCumEl.textContent = `Total JS time: ${cumulativeMs.toFixed(2)}ms`
  }
  cancelAnimationFrame(rafId)
  rafId = requestAnimationFrame(loop)
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
