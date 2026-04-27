import { Component } from '@geajs/core'
import { incGea } from './demo/casualties-panel-gea'

interface SheetCellProps {
  address: string
}

/** Step 1: static cell — counts as one SheetCell template run each (matches later steps). */
export default class SheetCell extends Component {
  declare props: SheetCellProps

  template({ address }: SheetCellProps) {
    incGea('SheetCell')
    return (
      <td class="sheet-cell" data-address={address} tabIndex={-1}>
        <span class="sheet-cell-value pointer-events-none" />
      </td>
    )
  }
}
