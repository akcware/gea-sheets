import { Component } from '@geajs/core'
import sheetStore from './store'
import { incGea } from './demo/casualties-panel-gea'

interface SheetCellProps {
  address: string
}

/** Step 2: cells show raw store text only (formula results from step 7). */
export default class SheetCell extends Component {
  declare props: SheetCellProps

  template({ address }: SheetCellProps) {
    incGea('SheetCell')
    return (
      <td class="sheet-cell" data-address={address} tabIndex={-1}>
        <span class="sheet-cell-value pointer-events-none">{sheetStore.cells[address] ?? ''}</span>
      </td>
    )
  }
}
