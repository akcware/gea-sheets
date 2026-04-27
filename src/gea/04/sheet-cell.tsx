import { Component } from '@geajs/core'
import sheetStore from './store'
import { incGea } from './demo/casualties-panel-gea'

interface SheetCellProps {
  address: string
}

/** Step 4: double-click / Enter / F2 to edit; no arrow navigation yet (step 5). */
export default class SheetCell extends Component {
  declare props: SheetCellProps

  editing = false
  editBuffer = ''
  inputEl: HTMLInputElement | null = null

  startEdit(): void {
    if (this.editing) return
    this.editing = true
    this.editBuffer = sheetStore.cells[this.props.address] ?? ''
    queueMicrotask(() => {
      this.inputEl?.focus()
      this.inputEl?.setSelectionRange(this.editBuffer.length, this.editBuffer.length)
    })
  }

  handleCellClick = (): void => {
    sheetStore.select(this.props.address)
    queueMicrotask(() => this.el?.focus())
  }

  handleCellDblClick = (e: globalThis.MouseEvent): void => {
    e.preventDefault()
    this.startEdit()
  }

  handleCellKeyDown = (e: KeyboardEvent): void => {
    if (this.editing) return
    if (e.ctrlKey || e.metaKey || e.altKey) return

    e.preventDefault?.()

    const key = e.key
    if (key === 'Enter') {
      this.startEdit()
      return
    }
    if (key === 'F2') {
      this.startEdit()
      return
    }
  }

  commitEdit(): void {
    if (!this.editing) return
    sheetStore.setCellRaw(this.props.address, this.editBuffer)
    this.editing = false
  }

  cancelEdit(): void {
    this.editing = false
    this.editBuffer = sheetStore.cells[this.props.address] ?? ''
    queueMicrotask(() => this.el?.focus())
  }

  handleKeyDown(e: KeyboardEvent): void {
    if (e.key === 'Enter') this.commitEdit()
    if (e.key === 'Escape') this.cancelEdit()
    e.stopPropagation()
  }

  handleInput = (e: { target: EventTarget | null }): void => {
    this.editBuffer = (e.target as HTMLInputElement).value
  }

  template({ address }: SheetCellProps) {
    incGea('SheetCell')
    const selected = sheetStore.activeAddress === this.props.address
    const { editing, editBuffer } = this
    const displayValue = sheetStore.cells[address] ?? ''

    return (
      <td
        class={`sheet-cell ${selected ? 'sheet-cell-selected' : ''}`}
        data-address={address}
        tabIndex={selected ? 0 : -1}
        click={this.handleCellClick}
        dblclick={this.handleCellDblClick}
        keydown={this.handleCellKeyDown}
      >
        {editing ? (
          <input
            class="sheet-cell-input"
            type="text"
            ref={this.inputEl}
            value={editBuffer}
            input={this.handleInput}
            blur={this.commitEdit}
            keydown={this.handleKeyDown}
          />
        ) : (
          <span class="sheet-cell-value pointer-events-none">{displayValue}</span>
        )}
      </td>
    )
  }
}
