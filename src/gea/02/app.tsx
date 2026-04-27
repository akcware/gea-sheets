import { Component } from '@geajs/core'
import { router } from '@geajs/core/router'
import sheetStore from './store'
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
          <p class="sheet-sub">Step 2: grid cells render raw text from the store.</p>
        </header>
        <Sheet />
      </div>
    )
  }
}
