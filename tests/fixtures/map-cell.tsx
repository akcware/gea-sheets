import { Component } from '@geajs/core'
import testStore from './test-store'

const ITEMS = ['a', 'b', 'c', 'd', 'e']

export default class MapCell extends Component {
  template() {
    return (
      <div>
        {ITEMS.map(item => (
          <td
            key={item}
            class={`cell ${testStore.activeId === item ? 'selected' : ''}`}
            tabIndex={testStore.activeId === item ? 0 : -1}
          >
            {item}
          </td>
        ))}
      </div>
    )
  }
}
