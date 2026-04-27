import { useSheetStore } from './store'
import { incReact } from './demo/casualties-panel'

export function FormulaBar() {
  incReact('FormulaBar')
  const addr = useSheetStore((s) => s.activeAddress) ?? '—'
  const barDraft = useSheetStore((s) => s.barDraft)
  const setBarDraft = useSheetStore((s) => s.setBarDraft)
  const commitBar = useSheetStore((s) => s.commitBar)

  return (
    <div className="formula-bar">
      <label className="formula-bar-label" htmlFor="sheet-formula-input">
        Cell {addr}
      </label>
      <input
        id="sheet-formula-input"
        className="formula-bar-input"
        type="text"
        value={barDraft}
        onInput={(e) => setBarDraft(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          const t = e.target as HTMLInputElement
          if (t?.value !== undefined) setBarDraft(t.value)
          commitBar()
        }}
        placeholder="e.g. 42 or =A1+B2"
        spellCheck={false}
      />
    </div>
  )
}
