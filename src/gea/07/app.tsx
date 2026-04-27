import { Component } from '@geajs/core'
import sheetStore from './store'
import { router } from '@geajs/core/router'
import Sheet from './sheet'
import { incGea } from './demo/casualties-panel-gea'

export default class App extends Component {
  created() {
    router.setRoutes({
      '/': App,
    })
  }

  template() {
    incGea('App')
    return (
      <div class="sheet-editor">
        <header class="sheet-header">
          <h1 class="sheet-title">Sheet Editor (Gea)</h1>
          <p class="sheet-sub">Step 7: cells starting with = are evaluated; earlier steps still apply for editing and navigation.</p>
        </header>
        <Sheet />
      </div>
    )
  }
}
