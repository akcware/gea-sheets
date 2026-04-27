import { renderLanding } from './landing/index'

type StepMount = { mount: (root: HTMLElement) => void }

/** Static glob so Vite emits correct chunk URLs (template dynamic imports can break in nested documents / preview). */
const geaStepLoaders = import.meta.glob<StepMount>('./gea/*/index.ts')
const reactStepLoaders = import.meta.glob<StepMount>('./react/*/index.tsx')

const params = new URLSearchParams(location.search)
const step = params.get('step') // e.g. 'gea-01' or 'react-10'

const root = document.getElementById('app')!

if (!step) {
  renderLanding(root)
} else {
  void loadStep(step)
}

async function loadStep(s: string) {
  const [family, num] = s.split('-')
  if ((family !== 'gea' && family !== 'react') || !num) {
    renderLanding(root)
    return
  }
  const keyGea = `./gea/${num}/index.ts`
  const keyReact = `./react/${num}/index.tsx`
  try {
    if (family === 'gea') {
      const load = geaStepLoaders[keyGea]
      if (!load) {
        console.error(`No Gea step module for ${keyGea}`)
        renderLanding(root)
        return
      }
      const mod = await load()
      mod.mount(root)
    } else {
      const load = reactStepLoaders[keyReact]
      if (!load) {
        console.error(`No React step module for ${keyReact}`)
        renderLanding(root)
        return
      }
      const mod = await load()
      mod.mount(root)
    }
  } catch (err) {
    console.error(`Failed to load step ${s}`, err)
    const hint = err instanceof Error ? err.message : String(err)
    root.innerHTML = `<p style="padding:1rem;font-family:system-ui">Could not load this step: ${escapeHtml(hint)}</p>`
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
