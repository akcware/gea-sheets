import { Component } from '@geajs/core'
import { router } from '@geajs/core/router'
import Sheet from './sheet'
import { incGea } from './demo/casualties-panel-gea'
import sheetStore from './store'

export default class App extends Component {
  created() {
    router.setRoutes({
      '/': App,
    })
    sheetStore.select('A1')
  }

  template() {
    incGea('App')
    return (
      <div class="sheet-editor">
        <header class="sheet-header">
          <h1 class="sheet-title">Sheet Editor (Gea)</h1>
          <p class="sheet-sub">Formulas reference cells (A1–J20). Edit in cells with double-click or keyboard.</p>
        </header>
        <Sheet />
      </div>
    )
  }
}
