import { Component } from '@geajs/core'
import testStore from './test-store'

export default class TestCell extends Component {
  declare props: { id: string }

  template({ id }: { id: string }) {
    const active = testStore.activeId === this.props.id
    return (
      <td class={`cell ${active ? 'selected' : ''}`} tabIndex={active ? 0 : -1}>
        <span>{id}</span>
      </td>
    )
  }
}
