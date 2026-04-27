import App from './app'
import '@geajs/ui/styles/theme.css'
import '../../shared/styles.css'
import '../../shared/casualties/panel.css'
import { initCasualtiesPanelGea } from './demo/casualties-panel-gea'

export function mount(root: HTMLElement): void {
  const t0 = performance.now()
  const renderMs = performance.now() - t0
  queueMicrotask(() => {
    const app = new App()
    app.render(root)
    initCasualtiesPanelGea(false, renderMs)
  })
}
