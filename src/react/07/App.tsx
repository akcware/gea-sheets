import { Sheet } from './Sheet'
import { incReact } from './demo/casualties-panel'

export function App() {
  incReact('App')
  return (
    <div className="sheet-editor">
      <header className="sheet-header">
        <h1 className="sheet-title">Sheet Editor (React + Zustand)</h1>
        <p className="sheet-sub">Step 7: cells starting with = are evaluated; earlier steps still apply for editing and navigation.</p>
      </header>
      <Sheet />
    </div>
  )
}
