import { useEffect } from 'react'
import { COL_LABELS, ROW_LABELS, useSheetStore } from './store'
import { incReact } from './demo/casualties-panel'
import { SheetCell } from './SheetCell'

export function Sheet() {
  incReact('Sheet')
  const active = useSheetStore((s) => s.activeAddress)

  useEffect(() => {
    if (!active) return
    queueMicrotask(() => {
      const el = document.querySelector(`[data-address="${active}"]`) as HTMLElement | null
      el?.focus()
    })
  }, [active])

  return (
    <div className="sheet-scroll">
      <table className="sheet-table">
        <thead>
          <tr>
            <th className="sheet-corner" />
            {COL_LABELS.map((label) => (
              <th key={label} className="sheet-col-head">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROW_LABELS.map((rowNum) => (
            <tr key={rowNum} className="sheet-row">
              <th className="sheet-row-head">{rowNum}</th>
              {COL_LABELS.map((col) => {
                const address = `${col}${rowNum}`
                return <SheetCell key={address} address={address} />
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
