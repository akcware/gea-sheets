import { createRoot } from 'react-dom/client'
import { App } from './App'
import { initCasualtiesPanelReact } from './demo/casualties-panel'
import '@geajs/ui/styles/theme.css'
import '../../shared/styles.css'
import '../../shared/casualties/panel.css'

export function mount(root: HTMLElement): void {
  const t0 = performance.now()
  createRoot(root).render(<App />)
  const renderMs = performance.now() - t0
  initCasualtiesPanelReact(false, renderMs)
}
