import { Component } from '@geajs/core'
import { COL_LABELS, ROW_LABELS } from './grid'
import { incGea } from './demo/casualties-panel-gea'
import SheetCell from './sheet-cell'

/** Step 1: static shell — no store yet. */
export default class Sheet extends Component {
  template() {
    incGea('Sheet')
    return (
      <div class="sheet-scroll">
        <table class="sheet-table">
          <thead>
            <tr>
              <th class="sheet-corner" />
              {COL_LABELS.map((label) => (
                <th key={label} class="sheet-col-head">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROW_LABELS.map((rowNum) => (
              <tr key={rowNum} class="sheet-row">
                <th class="sheet-row-head">{rowNum}</th>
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
}
