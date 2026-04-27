import { Component, __escapeHtml, __sanitizeAttr } from '@geajs/core';
import testStore from './test-store';
export default class TestCell extends Component {
  static __geaTagName = "test-cell";
  declare props: {
    id: string;
  };
  template({
    id
  }: {
    id: string;
  }) {
    const __id = this.id;
    const active = testStore.activeId === this.props.id;
    return `<td id="${__id}" class="${`cell ${active ? 'selected' : ''}`.trim()}"${(active ? 0 : -1) == null || (active ? 0 : -1) === false ? "" : ` tabIndex="${active ? 0 : -1}"`}><span id="${__id + "-b1"}">${__escapeHtml(String(id))}</span></td>`;
  }
  __onPropChange(key, value) {
    const __id = this.id;
    if (key === "id") {
      {
        const __el = this.element_;
        const active = testStore.activeId === this.props.id;
        const __boundValue = `cell ${active ? 'selected' : ''}`;
        if (__el) {
          const __newClass = (__boundValue != null ? String(__boundValue) : "").trim();
          if (__el.className !== __newClass) __el.className = __newClass;
        }
      }
      {
        const __el = this.element_;
        const active = testStore.activeId === this.props.id;
        const __boundValue = active ? 0 : -1;
        if (__el) if (__boundValue === null || __boundValue === undefined) __el.removeAttribute("tabIndex");else {
          const __newAttr = String(__boundValue);
          if (__el.getAttribute("tabIndex") !== __newAttr) __el.setAttribute("tabIndex", __newAttr);
        }
      }
      {
        const __el = this.__e0 || (this.__e0 = document.getElementById(__id + "-b1"));
        if (__el && __el.textContent !== value) __el.textContent = value;
      }
    }
  }
  __resetEls() {
    this.__e0 = null;
  }
  __observe_testStore_activeId(value, change) {
    if (this.rendered_) {
      {
        const __el = this.element_;
        const active = testStore.activeId === this.props.id;
        const __boundValue = `cell ${active ? 'selected' : ''}`;
        if (__el) {
          const __newClass = (__boundValue != null ? String(__boundValue) : "").trim();
          if (__el.className !== __newClass) __el.className = __newClass;
        }
      }
      {
        const __el = this.element_;
        const active = testStore.activeId === this.props.id;
        const __boundValue = active ? 0 : -1;
        if (__el) if (__boundValue === null || __boundValue === undefined) __el.removeAttribute("tabIndex");else {
          const __newAttr = String(__boundValue);
          if (__el.getAttribute("tabIndex") !== __newAttr) __el.setAttribute("tabIndex", __newAttr);
        }
      }
    }
  }
  createdHooks() {
    this.__observe(testStore, ["activeId"], this.__observe_testStore_activeId);
  }
}