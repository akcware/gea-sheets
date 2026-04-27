import { Sheet } from './Sheet'
import { incReact } from './demo/casualties-panel'

export function App() {
  incReact('App')
  return (
    <div className="sheet-editor">
      <header className="sheet-header">
        <h1 className="sheet-title">Sheet Editor (React)</h1>
        <p className="sheet-sub">Step 1: static table shell (store wiring starts in step 2).</p>
      </header>
      <Sheet />
    </div>
  )
}
