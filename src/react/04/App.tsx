import { Sheet } from './Sheet'
import { incReact } from './demo/casualties-panel'

export function App() {
  incReact('App')
  return (
    <div className="sheet-editor">
      <header className="sheet-header">
        <h1 className="sheet-title">Sheet Editor (React + Zustand)</h1>
        <p className="sheet-sub">Formulas reference cells (A1–J20). Edit in cells with double-click or keyboard.</p>
      </header>
      <Sheet />
    </div>
  )
}
