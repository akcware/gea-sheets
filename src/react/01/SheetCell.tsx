import { incReact } from './demo/casualties-panel'

/** Step 1: static cell — one SheetCell function run per cell (matches later steps). */
export function SheetCell({ address }: { address: string }) {
  incReact('SheetCell')
  return (
    <td className="sheet-cell" data-address={address} tabIndex={-1}>
      <span className="sheet-cell-value pointer-events-none" />
    </td>
  )
}
