import { steps } from './steps'
import type { Concept, Why } from './steps'
import { createCodeViewer } from './code-viewer'
import './landing.css'

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function fwLabel(fw: string): string {
  if (fw === 'gea') return 'Gea'
  if (fw === 'react') return 'React'
  return 'Both'
}

function createComparisonTable(
  label: string,
  items: { name: string; framework: string; detail: string }[]
): HTMLElement {
  if (items.length === 0) return document.createElement('div')

  // Split into per-framework lists. "both" items go into BOTH columns.
  const geaItems = [...items.filter(i => i.framework === 'gea'), ...items.filter(i => i.framework === 'both')]
  const reactItems = [...items.filter(i => i.framework === 'react'), ...items.filter(i => i.framework === 'both')]

  const wrapper = document.createElement('div')
  wrapper.className = 'cmp-wrapper'

  const heading = document.createElement('div')
  heading.className = 'cmp-heading'
  heading.textContent = label
  wrapper.appendChild(heading)

  const grid = document.createElement('div')
  grid.className = 'cmp-grid'

  // Column headers with counts
  grid.innerHTML = `
    <div class="cmp-col-head cmp-col-gea">Gea <span class="cmp-head-count">${geaItems.length}</span></div>
    <div class="cmp-col-head cmp-col-react">React <span class="cmp-head-count">${reactItems.length}</span></div>
  `

  // Rows side by side
  const maxRows = Math.max(geaItems.length, reactItems.length)
  for (let i = 0; i < maxRows; i++) {
    const gea = geaItems[i]
    const react = reactItems[i]
    grid.innerHTML += `
      <div class="cmp-cell cmp-cell-gea">${gea ? `<strong>${escapeHtml(gea.name)}</strong><span class="cmp-detail">${escapeHtml(gea.detail)}</span>` : ''}</div>
      <div class="cmp-cell cmp-cell-react">${react ? `<strong>${escapeHtml(react.name)}</strong><span class="cmp-detail">${escapeHtml(react.detail)}</span>` : ''}</div>
    `
  }

  wrapper.appendChild(grid)
  return wrapper
}

export function renderLanding(root: HTMLElement): void {
  root.innerHTML = ''
  root.className = ''

  const wrapper = document.createElement('div')
  wrapper.className = 'landing'

  // Hero
  const hero = document.createElement('div')
  hero.className = 'landing-hero'
  hero.innerHTML = `
    <h1>The Mother of All Apps</h1>
    <p class="subtitle">Building a spreadsheet editor, step by step</p>
    <p class="tagline">Two frameworks. One story. Ten steps from empty grid to full editor.</p>
  `
  wrapper.appendChild(hero)

  // Intro
  const intro = document.createElement('p')
  intro.className = 'landing-intro'
  intro.innerHTML = `Every step adds one feature. The same feature, implemented twice\u2014once with
    <strong>Gea</strong> (compile-time reactivity, zero virtual DOM) and once with
    <strong>React + Zustand</strong>. Watch the store grow, the components evolve,
    and the spreadsheet come alive.`
  wrapper.appendChild(intro)

  // Final result preview — show what we're building
  const preview = document.createElement('div')
  preview.className = 'final-preview'
  preview.innerHTML = `
    <h2 class="final-preview-title">Here\u2019s what we\u2019re building</h2>
    <div class="final-preview-grid">
      <div class="final-preview-col">
        <div class="final-preview-label">Gea</div>
        <iframe class="final-preview-iframe" src="?step=gea-10" title="Final result — Gea"></iframe>
      </div>
      <div class="final-preview-col">
        <div class="final-preview-label">React + Zustand</div>
        <iframe class="final-preview-iframe" src="?step=react-10" title="Final result — React"></iframe>
      </div>
    </div>
  `
  wrapper.appendChild(preview)

  // Cumulative counters — tracked per framework
  let geaConceptCount = 0
  let reactConceptCount = 0
  let geaWhyCount = 0
  let reactWhyCount = 0

  // Steps
  for (const step of steps) {
    for (const c of step.concepts) {
      if (c.framework === 'gea' || c.framework === 'both') geaConceptCount++
      if (c.framework === 'react' || c.framework === 'both') reactConceptCount++
    }
    for (const w of step.whys) {
      if (w.framework === 'gea' || w.framework === 'both') geaWhyCount++
      if (w.framework === 'react' || w.framework === 'both') reactWhyCount++
    }

    const section = document.createElement('section')
    section.className = 'step-section'
    section.id = `step-${step.num}`

    // Header
    const header = document.createElement('div')
    header.className = 'step-header'
    header.innerHTML = `
      <span class="step-num">${step.num}</span>
      <h2 class="step-title">${escapeHtml(step.title)}</h2>
    `
    section.appendChild(header)

    // Description
    const desc = document.createElement('p')
    desc.className = 'step-desc'
    desc.textContent = step.description
    section.appendChild(desc)

    // Side-by-side: code + preview FIRST
    const content = document.createElement('div')
    content.className = 'step-content'

    // Left: code viewer
    const codeSide = document.createElement('div')
    codeSide.className = 'step-code-side'
    const viewer = createCodeViewer(step.geaFiles, step.reactFiles, step.num)
    codeSide.appendChild(viewer)
    content.appendChild(codeSide)

    // Right: live preview iframe
    const previewSide = document.createElement('div')
    previewSide.className = 'step-preview-side'

    const previewLabel = document.createElement('div')
    previewLabel.className = 'step-preview-label'
    previewLabel.textContent = `Live preview \u2014 Step ${step.num}`

    const iframe = document.createElement('iframe')
    iframe.className = 'step-preview-iframe'
    iframe.src = `?step=gea-${step.num}`
    iframe.setAttribute('title', `Step ${step.num} preview`)

    previewSide.appendChild(previewLabel)
    previewSide.appendChild(iframe)
    content.appendChild(previewSide)

    section.appendChild(content)

    // Sync iframe with code viewer's framework toggle
    const fwBtns = viewer.querySelectorAll('.cv-fw-btn')
    fwBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const fw = (btn as HTMLElement).dataset.fw
        if (fw) {
          iframe.src = `?step=${fw}-${step.num}`
          previewLabel.textContent = `Live preview \u2014 Step ${step.num} (${fwLabel(fw)})`
        }
      })
    })

    // WHY pills — right after code+preview
    if (step.whys.length > 0) {
      const whysWrap = document.createElement('div')
      whysWrap.className = 'whys-pills'
      for (const w of step.whys) {
        const pill = document.createElement('button')
        pill.className = 'why-pill'
        pill.setAttribute('data-fw', w.framework)
        pill.innerHTML = `<span class="why-pill-q">?</span> ${escapeHtml(w.question)} <span class="why-pill-fw">${fwLabel(w.framework)}</span>`

        const answer = document.createElement('div')
        answer.className = 'why-pill-answer'
        answer.textContent = w.answer

        const wrapper = document.createElement('div')
        wrapper.className = 'why-pill-wrap'
        wrapper.appendChild(pill)
        wrapper.appendChild(answer)

        pill.addEventListener('click', () => {
          wrapper.classList.toggle('why-open')
        })

        whysWrap.appendChild(wrapper)
      }
      section.appendChild(whysWrap)
    }

    // Concepts comparison table
    if (step.concepts.length > 0) {
      section.appendChild(
        createComparisonTable(
          'New concepts',
          step.concepts.map(c => ({ name: c.name, framework: c.framework, detail: c.description }))
        )
      )
    }

    // Cumulative scoreboard — Gea vs React
    if (geaConceptCount > 0 || reactConceptCount > 0) {
      const counters = document.createElement('div')
      counters.className = 'step-scoreboard'
      counters.innerHTML = `
        <div class="scoreboard-side scoreboard-gea">
          <span class="scoreboard-fw">Gea</span>
          <span class="scoreboard-stat">${geaConceptCount} concepts</span>
          <span class="scoreboard-stat">${geaWhyCount} whys</span>
        </div>
        <div class="scoreboard-side scoreboard-react">
          <span class="scoreboard-fw">React</span>
          <span class="scoreboard-stat">${reactConceptCount} concepts</span>
          <span class="scoreboard-stat">${reactWhyCount} whys</span>
        </div>
      `
      section.appendChild(counters)
    }

    wrapper.appendChild(section)
  }

  // Outro
  const outro = document.createElement('div')
  outro.className = 'landing-outro'
  outro.innerHTML = `
    <div class="outro-scoreboard">
      <div class="outro-score outro-score-gea">
        <span class="outro-score-fw">Gea</span>
        <span class="outro-score-num">${geaConceptCount}</span>
        <span class="outro-score-label">concepts</span>
        <span class="outro-score-num">${geaWhyCount}</span>
        <span class="outro-score-label">whys</span>
      </div>
      <div class="outro-score outro-score-react">
        <span class="outro-score-fw">React</span>
        <span class="outro-score-num">${reactConceptCount}</span>
        <span class="outro-score-label">concepts</span>
        <span class="outro-score-num">${reactWhyCount}</span>
        <span class="outro-score-label">whys</span>
      </div>
    </div>
    <h2 class="outro-heading">Same app. Fewer concepts.</h2>
    <p class="outro-body">
      Ten steps. Two frameworks. One spreadsheet. Gea got there with
      <strong>${geaConceptCount} concepts</strong> and <strong>${geaWhyCount} whys</strong>\u2014
      React needed <strong>${reactConceptCount}</strong> and <strong>${reactWhyCount}</strong>.
      The difference isn\u2019t what Gea adds. It\u2019s what it doesn\u2019t need.
    </p>
    <p class="outro-body">
      No virtual DOM. No hooks. No memoization. Just classes, properties, and a compiler
      that knows exactly what changed.
    </p>
  `
  wrapper.appendChild(outro)

  // Footer
  const footer = document.createElement('div')
  footer.className = 'landing-footer'
  footer.innerHTML = `
    Built with <a href="https://geajs.com">Gea</a> and <a href="https://react.dev">React</a>
  `
  wrapper.appendChild(footer)

  root.appendChild(wrapper)
}
