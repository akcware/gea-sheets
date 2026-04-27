import { Component } from '@geajs/core'
import sheetStore from './store'
import { incGea } from './demo/casualties-panel-gea'

interface SheetCellProps {
  address: string
}

/** Step 3: click selection + focus — display raw store text only. */
export default class SheetCell extends Component {
  declare props: SheetCellProps

  handleCellClick = (): void => {
    sheetStore.select(this.props.address)
    queueMicrotask(() => this.el?.focus())
  }

  template({ address }: SheetCellProps) {
    incGea('SheetCell')
    const selected = sheetStore.activeAddress === this.props.address
    const displayValue = sheetStore.cells[address] ?? ''
    return (
      <td
        class={`sheet-cell ${selected ? 'sheet-cell-selected' : ''}`}
        data-address={address}
        tabIndex={selected ? 0 : -1}
        click={this.handleCellClick}
      >
        <span class="sheet-cell-value pointer-events-none">{displayValue}</span>
      </td>
    )
  }
}
