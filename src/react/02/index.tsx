import { useSheetStore } from './store'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import '@geajs/ui/styles/theme.css'
import '../../shared/styles.css'
import '../../shared/casualties/panel.css'
import { initCasualtiesPanelReact } from './demo/casualties-panel'

export function mount(root: HTMLElement): void {
  ;(window as any).__reactSheetStore = useSheetStore
  const t0 = performance.now()
  createRoot(root).render(<App />)
  const renderMs = performance.now() - t0
  initCasualtiesPanelReact(true, renderMs)
}
