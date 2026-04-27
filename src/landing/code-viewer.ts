import type { StepFile } from './steps'
import { createHighlighter, type Highlighter } from 'shiki'

let highlighterPromise: Promise<Highlighter> | null = null

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['monokai'],
      langs: ['typescript', 'tsx']
    })
  }
  return highlighterPromise
}

/** Determine language from filename. */
function langFromFile(name: string): 'tsx' | 'typescript' {
  return name.endsWith('.tsx') ? 'tsx' : 'typescript'
}

/** Highlight code with Shiki, returning inner HTML (without the outer pre/code wrapper). */
async function highlight(code: string, lang: 'tsx' | 'typescript'): Promise<string> {
  const hl = await getHighlighter()
  const html = hl.codeToHtml(code, { lang, theme: 'monokai' })
  // Shiki returns <pre ...><code>...</code></pre>. Extract the inner content of <code>.
  const codeMatch = html.match(/<code[^>]*>([\s\S]*)<\/code>/)
  return codeMatch ? codeMatch[1] : html
}

/** Wrap code with line numbers. */
function addLineNumbers(highlightedCode: string): string {
  const lines = highlightedCode.split('\n')
  // Shiki may leave a trailing empty line from the closing tag
  if (lines.length > 0 && lines[lines.length - 1].trim() === '') {
    lines.pop()
  }
  return lines.map((line, i) => `<span class="cv-line-num">${i + 1}</span>${line}`).join('\n')
}

/** Normalize filename for cross-framework matching. */
function normalizeFileName(name: string): string {
  return name
    .replace(/\.tsx?$/, '')
    .replace(/-([a-z])/g, (_, c) => c.toUpperCase()) // kebab -> camel
    .toLowerCase()
}

/** Find best matching file index in target files for a source filename. */
function findMatchingFileIdx(sourceName: string, targetFiles: StepFile[]): number {
  const norm = normalizeFileName(sourceName)
  const idx = targetFiles.findIndex(f => normalizeFileName(f.name) === norm)
  return idx >= 0 ? idx : 0
}

/** Escape HTML for displaying raw code before highlighter is ready. */
function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Add line numbers to plain-text (unhighlighted) code. */
function addLineNumbersPlain(code: string): string {
  const lines = code.split('\n')
  return lines.map((line, i) => `<span class="cv-line-num">${i + 1}</span>${escapeHtml(line)}`).join('\n')
}

export function createCodeViewer(geaFiles: StepFile[], reactFiles: StepFile[], stepNum: string): HTMLElement {
  const container = document.createElement('div')
  container.className = 'cv-container'

  // Framework toggle
  const frameworkBar = document.createElement('div')
  frameworkBar.className = 'cv-framework-bar'
  frameworkBar.innerHTML = `
    <button class="cv-fw-btn cv-fw-active" data-fw="gea">Gea</button>
    <button class="cv-fw-btn" data-fw="react">React</button>
  `
  container.appendChild(frameworkBar)

  // Tab bar + mode toggle row
  const tabRow = document.createElement('div')
  tabRow.className = 'cv-tab-row'

  const tabBar = document.createElement('div')
  tabBar.className = 'cv-tab-bar'
  tabRow.appendChild(tabBar)

  const modeToggle = document.createElement('button')
  modeToggle.className = 'cv-mode-toggle'
  modeToggle.textContent = 'original'
  tabRow.appendChild(modeToggle)

  container.appendChild(tabRow)

  // Code area
  const codeArea = document.createElement('pre')
  codeArea.className = 'cv-code'
  const codeEl = document.createElement('code')
  codeArea.appendChild(codeEl)
  container.appendChild(codeArea)

  // State
  let currentFw: 'gea' | 'react' = 'gea'
  let currentFileIdx = 0
  let showCompiled = false
  const compiledCache = new Map<string, string>()
  const highlightCache = new Map<string, string>()

  // Kick off highlighter initialization eagerly
  getHighlighter()

  function getFiles() {
    return currentFw === 'gea' ? geaFiles : reactFiles
  }

  function renderTabs() {
    const files = getFiles()
    tabBar.innerHTML = files
      .map(
        (f, i) =>
          `<button class="cv-tab ${i === currentFileIdx ? 'cv-tab-active' : ''}" data-idx="${i}">${f.name}</button>`
      )
      .join('')
    modeToggle.textContent = showCompiled ? 'compiled' : 'original'
    modeToggle.classList.toggle('cv-mode-compiled', showCompiled)
  }

  async function highlightAndCache(code: string, fileName: string, cacheKey: string): Promise<string> {
    const cached = highlightCache.get(cacheKey)
    if (cached) return cached

    const lang = langFromFile(fileName)
    const result = addLineNumbers(await highlight(code, lang))
    highlightCache.set(cacheKey, result)
    return result
  }

  function renderCode() {
    const files = getFiles()
    const file = files[currentFileIdx]
    if (!file) return

    if (showCompiled) {
      const cacheKey = `compiled-${currentFw}-${stepNum}-${file.name}`
      const compiledCacheKey = `${currentFw}-${stepNum}-${file.name}`
      const cachedCompiled = compiledCache.get(compiledCacheKey)

      if (cachedCompiled) {
        // Show raw immediately, then replace with highlighted
        const hlCached = highlightCache.get(cacheKey)
        if (hlCached) {
          codeEl.innerHTML = hlCached
        } else {
          codeEl.innerHTML = addLineNumbersPlain(cachedCompiled)
          highlightAndCache(cachedCompiled, file.name, cacheKey).then(html => {
            if (getFiles()[currentFileIdx]?.name === file.name && showCompiled) {
              codeEl.innerHTML = html
            }
          })
        }
      } else {
        codeEl.innerHTML = addLineNumbersPlain('// Loading compiled output\u2026')
        fetchCompiled(currentFw, stepNum, file.name).then(compiled => {
          compiledCache.set(compiledCacheKey, compiled)
          if (getFiles()[currentFileIdx]?.name === file.name && showCompiled) {
            codeEl.innerHTML = addLineNumbersPlain(compiled)
            highlightAndCache(compiled, file.name, cacheKey).then(html => {
              if (getFiles()[currentFileIdx]?.name === file.name && showCompiled) {
                codeEl.innerHTML = html
              }
            })
          }
        })
      }
    } else {
      const code = file.content.trimEnd()
      const cacheKey = `original-${currentFw}-${file.name}`
      const hlCached = highlightCache.get(cacheKey)
      if (hlCached) {
        codeEl.innerHTML = hlCached
      } else {
        // Show raw code immediately
        codeEl.innerHTML = addLineNumbersPlain(code)
        // Then replace with highlighted version
        highlightAndCache(code, file.name, cacheKey).then(html => {
          if (getFiles()[currentFileIdx]?.name === file.name && !showCompiled) {
            codeEl.innerHTML = html
          }
        })
      }
    }
  }

  function render() {
    renderTabs()
    renderCode()
    frameworkBar.querySelectorAll('.cv-fw-btn').forEach(btn => {
      const el = btn as HTMLElement
      el.classList.toggle('cv-fw-active', el.dataset.fw === currentFw)
    })
  }

  // Framework switch — preserve active file by name matching
  frameworkBar.addEventListener('click', e => {
    const btn = (e.target as HTMLElement).closest('.cv-fw-btn') as HTMLElement | null
    if (!btn?.dataset.fw) return
    const newFw = btn.dataset.fw as 'gea' | 'react'
    if (newFw === currentFw) return
    const currentFileName = getFiles()[currentFileIdx]?.name ?? ''
    currentFw = newFw
    const newFiles = getFiles()
    currentFileIdx = findMatchingFileIdx(currentFileName, newFiles)
    render()
  })

  tabBar.addEventListener('click', e => {
    const btn = (e.target as HTMLElement).closest('.cv-tab') as HTMLElement | null
    if (btn?.dataset.idx == null) return
    currentFileIdx = Number(btn.dataset.idx)
    render()
  })

  modeToggle.addEventListener('click', () => {
    showCompiled = !showCompiled
    render()
  })

  render()
  return container
}

/** Fetch compiled version of a source file via Vite's dev server transform. */
async function fetchCompiled(fw: string, stepNum: string, fileName: string): Promise<string> {
  const path = `/src/${fw}/${stepNum}/${fileName}`
  try {
    const res = await fetch(path)
    if (!res.ok) return `// Could not load compiled output for ${fileName}`
    let text = await res.text()

    // --- Phase 1: Truncate from the first HMR/refresh boundary line onwards ---
    // Find the FIRST line that signals HMR boilerplate and cut everything from there.
    const lines = text.split('\n')
    let cutIdx = lines.length
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      if (
        /import\.meta\.hot/.test(line) ||
        /__vite__createHotContext/.test(line) ||
        /\bRefreshRuntime\b/.test(line) ||
        /\/@react-refresh/.test(line) ||
        /\/@vite\/client/.test(line) ||
        /if\s*\(import\.meta\.hot\)/.test(line)
      ) {
        cutIdx = i
        break
      }
    }
    text = lines.slice(0, cutIdx).join('\n')
    // Gea prepends HMR (`var hot = import.meta.hot;` is often line 0). Cutting there
    // would drop the whole module — fall back to full text and strip HMR in phase 2.
    const fullText = lines.join('\n')
    if (!text.trim() && fullText.trim()) {
      text = fullText
    }

    // --- Phase 2: Strip individual scattered boilerplate lines ---
    text = text
      // @vite and react-refresh imports
      .replace(/^import\s.*["'][\/@]vite.*["'].*$/gm, '')
      .replace(/^import\s.*["'].*\/@react-refresh.*["'].*$/gm, '')
      .replace(/^import\s.*["'].*node_modules\/vite.*["'].*$/gm, '')
      // HMR / hot context lines
      .replace(/^.*import\.meta\.hot.*$/gm, '')
      .replace(/^.*__vite__createHotContext.*$/gm, '')
      .replace(/^.*createHotContext.*$/gm, '')
      .replace(/^.*__hmr__.*$/gm, '')
      .replace(/^.*_hot_dispose.*$/gm, '')
      // React-refresh runtime lines
      .replace(/^.*\bRefreshRuntime\b.*$/gm, '')
      .replace(/^.*\$RefreshReg\$.*$/gm, '')
      .replace(/^.*\$RefreshSig\$.*$/gm, '')
      .replace(/^.*window\.\$RefreshReg\$.*$/gm, '')
      .replace(/^.*window\.\$RefreshSig\$.*$/gm, '')
      .replace(/^.*RefreshRuntime\.injectIntoGlobalHook.*$/gm, '')
      .replace(/^.*\bReactRefresh\b.*$/gm, '')
      // Vite plugin react references
      .replace(/^.*__vite_plugin_react.*$/gm, '')
      .replace(/^.*__vite_ssr.*$/gm, '')
      // Standalone _s() calls inserted by react-refresh
      .replace(/^\s*_s\(\);?\s*$/gm, '')
      // _c = ComponentName assignments at end of file
      .replace(/^\s*_c\d*\s*=\s*\w+;?\s*$/gm, '')
      // PURE annotations
      .replace(/\/\*\*?\s*@__PURE__\s*\*\//g, '')
      // sourceMappingURL comments
      .replace(/^\/\/# sourceMappingURL=.*$/gm, '')
      // Clean up excessive blank lines and trim
      .replace(/\n{3,}/g, '\n\n')
      .replace(/^\n+/, '')
      .trimEnd()

    return text || `// Empty compiled output for ${fileName}`
  } catch {
    return `// Compiled output only available in dev mode\n// Run: npm run dev`
  }
}
