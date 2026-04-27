import { Store } from '@geajs/core'

class TestStore extends Store {
  activeId: string | null = null

  select(id: string): void {
    this.activeId = id
  }
}

export default new TestStore()
