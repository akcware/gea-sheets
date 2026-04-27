---
name: Sheet editor comparison docs
overview: "A single-page interactive article that builds a spreadsheet editor from scratch in both Gea and React+Zustand, step by step. Each step has incremental live demos, code, a running Casualties panel, and WHY pills. The thesis: React's complexity grows super-linearly because of fundamental architecture choices, while Gea stays flat -- and we should question how much complexity we've accepted as 'normal.'"
todos:
  - id: vendor-react-example
    content: Copy sheet-editor-react into examples/sheet-editor-react with standalone package.json, vite config, aligned styling
    status: completed
  - id: incremental-react-builds
    content: Add ?step=N feature flag to React demo so each step's iframe only shows features up to that point
    status: completed
  - id: incremental-gea-builds
    content: Add ?step=N feature flag to Gea demo similarly
    status: completed
  - id: casualties-panel
    content: 'Add floating Casualties panel to both demos: module-level re-execution/patch counters, interaction timer (last + cumulative), external vanilla DOM panel updated via rAF'
    status: completed
  - id: interaction-timer
    content: Wrap all store actions with performance.now() + rAF settlement detection to measure per-interaction and cumulative framework rendering time
    status: completed
  - id: benchmark-button
    content: Add 'Run 50 moves' button for wall-time comparison in both demos
    status: completed
  - id: build-script
    content: scripts/build-sheet-comparison-demos.mjs builds both demos into docs/public/sheet-comparison/
    status: completed
  - id: vitepress-page
    content: Write docs/comparison/sheet-editor-deep-dive.md with all 13 steps, WHY pills, casualties, complexity chart, sidebar+SUMMARY entries
    status: completed
isProject: false
---

# Building a Spreadsheet: React vs Gea, Step by Step

## Premise and tone

The spreadsheet is the mother of all apps -- data grid, shared state, cell selection, keyboard navigation, side effects, inline editing, formula engine. If a framework handles this cleanly, it handles anything.

We build it from scratch in React+Zustand and Gea, **simultaneously**, feature by feature. At every step we show working code and a live demo for both. We track two things throughout:

1. **WHY pills** -- small expandable callouts at every point where React introduces a concept that exists _only because of its architecture_. Each one asks: "Why do I have to do this?" The answer always traces back to a design choice.
2. **The Casualties panel** -- a floating panel visible at all times, showing how many times each component was _re-executed_ (React) or _patched_ (Gea). In React, component functions die and are reborn on every render. In Gea, components _live_ for as long as they're on screen. The panel tracks this.

**Tone**: Fun. Dark humor. Technically rigorous. Not hostile to React ("React isn't bad -- it's the most battle-tested UI library ever"). The question is: _how did we come to accept all this complexity as normal?_ What if it didn't have to be this way?

---

## Recurring design elements

### WHY pills

A small `[WHY?]` button/badge inline with the code. Clicking/hovering expands a short explanation. Some WHYs appear multiple times (e.g., `className` appears in every code block, the WHY pill appears the first time, then a ghost/dimmed version in later occurrences as a reminder).

Complete catalog of WHY pills (each one appears at the step where the concept is first introduced):

1. **WHY `className`?** (Step 1) -- Because `class` is a reserved keyword in JavaScript, and React's JSX compiles to `React.createElement()` which passes attributes as JS object properties. But JSX isn't JavaScript -- it's a syntax extension that gets compiled away. Gea's compiler targets the DOM directly, so it uses `class`.
2. **WHY `set()`?** (Step 2) -- Because you can't just write `this.cells = {...}`. Zustand's store is a plain object, not a proxy. It has no way to detect mutations. You must explicitly call `set()` to notify subscribers that something changed.
3. **WHY `get()`?** (Step 2) -- Because inside a Zustand action, there's no `this`. The store is an object literal inside `create()`. You need `get()` to read the current state of your own store.
4. **WHY `set((s) => ...)` updater?** (Step 2) -- Because `set({ cells: newCells })` might use stale state if you read `get()` earlier and something changed between the read and the set. The updater pattern gives you the _latest_ state.
5. **WHY selectors `(s) => s.activeAddress`?** (Step 3) -- Because without them, `useSheetStore()` subscribes to the entire store. ANY change to ANY field re-renders the component. Selectors are opt-in performance -- you must manually narrow what you subscribe to.
6. **WHY `Object.is()` comparison?** (Step 3) -- Zustand compares the old and new selector result with `Object.is()`. If the result is a new object reference (even with identical values), it's a "change" and triggers re-render. This is why subscribing to `activeAddress` (a string that changes) re-renders all 200 cells.
7. **WHY can't I Cmd-click `select`?** (Step 3) -- In the JSX, you write `onClick={() => select(address)}` where `select` came from `useSheetStore((s) => s.select)`. Your IDE can't trace through the generic hook + selector indirection to find where `select` is defined. Code navigation is broken at the framework boundary. In Gea, `sheetStore.select(this.props.address)` is a direct method call -- Cmd-click lands on the definition.
8. **WHY `useEffect`?** (Step 4) -- Function components can't have side effects during render. The function runs, returns JSX, done. If you need to _do_ something after render -- like focus an element -- you need `useEffect`.
9. **WHY `[active]` dependency array?** (Step 4) -- React can't automatically detect what your effect reads. You must manually list every reactive value. Omit one: stale data. Include extras: runs too often. Entire classes of bugs come from this.
10. **WHY `useState`?** (Step 6) -- Function components re-run from scratch every render. `let editing = false` at the top of the function is re-declared to `false` on every render. It can't hold state. `useState` is an escape hatch: it hooks into React's internal fiber to persist a value across the death-and-rebirth cycle of the function.
11. **WHY `useRef`?** (Step 6) -- Same problem. You need a mutable container that survives renders _without_ triggering new ones. Used for DOM references AND as a general "escape the render cycle" mechanism.
12. **WHY does hook order matter?** (Step 6) -- React identifies hooks by _call order_, not by name. `useState` #1 maps to the first state slot, #2 to the second, etc. If you put a hook inside an `if`, the order changes between renders and React assigns values to the wrong slots. This is why hooks can't be conditional, can't be in loops, can't be called after early returns.
13. **WHY `useCallback`?** (Step 7) -- Functions are re-created every render. `const startEdit = () => {...}` creates a new function object each time. If you pass it as a prop, child components see a new reference and re-render. `useCallback` memoizes it. But now you need ANOTHER dependency array.
14. **WHY `[address, editing]` on `useCallback`?** (Step 7) -- Same footgun as `useEffect` deps. React needs to know when to recreate the closure. Miss `editing`: stale closure reads the old value forever. Include too many: memoization is pointless, function recreates every render anyway.
15. **WHY `getState()`?** (Step 7) -- Inside `startEdit`, you need `cells[address]`. Three bad options: (a) subscribe via selector -- adds a subscription, re-renders on every keystroke in any cell, (b) put `cells` in `useCallback` dep array -- recreates callback on every keystroke, (c) `getState()` -- reads current state imperatively, no subscription, no dependency. The developer picks (c), the least worst option.
16. **WHY `{ ...s.cells, [address]: raw }`?** (Step 9) -- Immutability. Zustand detects changes via reference equality. If you write `s.cells[address] = raw`, the `cells` reference doesn't change, subscribers don't see the update. You must create a new object. Every. Single. Time. O(n) copies for an O(1) change.
17. **WHY `sameComputedCell()`?** (Step 10) -- `recalc()` creates a new `computed` record. Every cell's selector receives a new object reference even if the value is structurally identical. Without a custom equality function, all 200 cells re-render on every recalc. The developer must write and maintain this function by hand.

### Casualties panel

A fixed/sticky floating panel at the bottom-right of the viewport that shows three metrics:

```
┌──────────────── CASUALTIES ─────────────────┐
│                                             │
│  Component re-executions:                   │
│    App           ███  3                     │
│    Sheet         ███  3                     │
│    FormulaBar    ██████████  47             │
│    SheetCell     ██████████████  10,200     │
│                                             │
│  Total: 10,253                              │
│                                             │
│  ⏱ Last interaction:    4.2ms               │
│  ⏱ Total framework time: 847ms             │
│                                             │
│  [Gea: 204 patches · 0.3ms · 12ms total]   │
└─────────────────────────────────────────────┘
```

**Three metrics**:

1. **Casualties (re-executions / patches)**: How many times component functions were called (React) or patch functions fired (Gea). A module-level `Map<string, number>` incremented at the top of each React component function body (before any hooks). For Gea, incremented in each component's observer/patch callback.
2. **Last interaction time**: Wall-clock time from the moment a user action fires to when the browser is ready to paint (meaning all framework DOM work is committed). Measured by wrapping every store action with `performance.now()` at the start and `requestAnimationFrame` at the end:

```ts
let cumulative = 0
let lastInteraction = 0

function measure(action: () => void) {
  const start = performance.now()
  action()
  requestAnimationFrame(() => {
    const elapsed = performance.now() - start
    lastInteraction = elapsed
    cumulative += elapsed
    updatePanel()
  })
}
```

This is apples-to-apples: in React 18, `set()` triggers synchronous rendering inside event handlers, and by `requestAnimationFrame` the reconciliation + VDOM diff + DOM commit are all finished. In Gea, store mutations are synchronous and patches fire in `queueMicrotask`, so by `requestAnimationFrame` all patches are committed. Same timer, same settlement detection.

1. **Cumulative framework time**: Running total of all interaction times across the session. After 50 clicks, the reader sees something like "React: 847ms" vs "Gea: 12ms" -- a visceral, growing number that makes the cost tangible.

**Implementation details**:

- The panel is rendered as **vanilla DOM** (`document.createElement`, appended to `document.body`) -- NOT inside React. This avoids the self-fulfilling prophecy: if we used `useState` to display the count, React would re-render to show it, incrementing the count, causing another re-render...
- Updated via a `requestAnimationFrame` loop that reads from the module-level counter map and the timing variables.
- For the timing wrapper, monkey-patch all store action entry points. In React: wrap `useSheetStore.getState().select`, `.moveSelection`, `.setCellRaw`, `.commitBar`, `.setBarDraft` by replacing them on the store with measured versions. In Gea: similarly wrap `sheetStore.select`, `.moveSelection`, etc.
- The `requestAnimationFrame` settlement is clean because both frameworks do their work synchronously or in microtasks (which resolve before rAF).

The panel scrolls with the user. As they progress through the steps, the numbers grow. React's grow fast. Gea's barely move. The timing makes it undeniable -- not just "more re-renders" but "measurably more milliseconds spent doing framework bookkeeping."

---

## The story: build steps

### Opener

> "Let's build the mother of all apps."
>
> "A spreadsheet. 200 cells. Formulas. Keyboard navigation. Inline editing. The works."
>
> "We'll build it twice. Once in React + Zustand -- the most popular framework and one of its simplest state libraries. Once in Gea."
>
> "Same features. Same CSS. Same behavior. The only difference is the framework."
>
> "At every step, we'll ask a simple question: _why?_ Why do I have to write this? Why can't it be simpler?"

Show the **two finished demos side-by-side** at the top (full-featured, with Casualties panel running). Let the reader play. Then: "Now let's rewind to the beginning and build this, one feature at a time."

---

### Step 1 -- "The Grid"

**Feature**: Render a 10x20 HTML table with column headers (A-J), row numbers (1-20), and 200 empty cells.

**React**:

```tsx
export function App() {
  return (
    <div className="sheet-editor">
      {' '}
      {/* WHY className? */}
      <table className="sheet-table">
        <thead>
          <tr>
            {COL_LABELS.map(label => (
              <th key={label} className="sheet-col-head">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROW_LABELS.map(rowNum => (
            <tr key={rowNum}>
              {COL_LABELS.map(col => (
                <SheetCell key={`${col}${rowNum}`} address={`${col}${rowNum}`} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function SheetCell({ address }: { address: string }) {
  return (
    <td className="sheet-cell">
      <span className="sheet-cell-value" />
    </td>
  )
}
```

**Gea**:

```tsx
export default class App extends Component {
  template() {
    return <div class="sheet-editor">{/* ... identical structure, but `class` not `className` */}</div>
  }
}

export default class SheetCell extends Component {
  declare props: { address: string }
  template() {
    return (
      <td class="sheet-cell">
        <span class="sheet-cell-value" />
      </td>
    )
  }
}
```

**WHY pills**: `className` [WHY #1]

**The fundamental difference to establish here** (prose, not a WHY pill):

> In React, `SheetCell` is a _function_. Right now it renders once and sits quietly. But this function will be _called again_ -- every time any state it subscribes to changes, React throws away its return value and calls the function from scratch. Every local variable dies and is re-declared. The function has no memory.
>
> In Gea, `SheetCell` is a _class instance_ -- an _object_. It's created once and _lives_ for as long as it's visible on screen. Its `template()` runs once to create the initial DOM. After that, only surgical patches update specific DOM nodes. The object persists. Its fields persist. It has memory.
>
> This difference -- **ephemeral function vs. living object** -- is the root cause of everything that follows.

**Casualties panel**: Both show 200 (one construction per cell). They're equal. _For now._

---

### Step 2 -- "The Store"

**Feature**: Create a data store to hold cell values and a `select()` method that records which cell is active.

**React + Zustand** -- the Zustand `create()` factory:

```ts
export const useSheetStore = create<SheetStoreState>((set, get) => ({
  cells: {},
  activeAddress: null,
  barDraft: '',

  select: address => {
    const { cells } = get() // WHY get()?
    set({
      // WHY set()?
      activeAddress: address,
      barDraft: cells[address] ?? ''
    })
  }
}))
```

**Gea** -- a plain class:

```ts
export class SheetStore extends Store {
  cells: Record<string, string> = {}
  activeAddress: string | null = null
  barDraft = ''

  select(address: string): void {
    this.activeAddress = address
    this.barDraft = this.cells[address] ?? ''
  }
}

export default new SheetStore()
```

**WHY pills**: `set()` [WHY #2], `get()` [WHY #3], `set((s) => ...)` [WHY #4]

**Prose**:

> Zustand's `create()` takes a function that receives `set` and `get` and returns an object. This is not a class -- it's a closure pattern. You can't say `this.cells` because there is no `this`. You read state with `get()` and write it with `set()`. Special semantics for a special system.
>
> Gea's store is pure OOP. It's a class you could write in any language. It could run on a server, in a test, in a Node script. `Store` as a base class adds only reactivity -- the proxy that detects mutations. It doesn't change the API. If you know how to write a class, you know how to write a Gea store.

**Casualties panel**: Still equal (no interactions yet).

---

### Step 3 -- "Click to Select"

**Feature**: Click a cell to select it. The selected cell gets a blue outline.

**React** -- subscribing to `activeAddress`:

```tsx
export function SheetCell({ address }: { address: string }) {
  const activeAddress = useSheetStore(s => s.activeAddress) // WHY selector?
  const select = useSheetStore(s => s.select)

  const selected = activeAddress === address

  return (
    <td className={`sheet-cell ${selected ? 'sheet-cell-selected' : ''}`} onClick={() => select(address)}>
      <span className="sheet-cell-value" />
    </td>
  )
}
```

**Gea**:

```tsx
template({ address }: SheetCellProps) {
  const selected = sheetStore.activeAddress === this.props.address

  return (
    <td class={`sheet-cell ${selected ? 'sheet-cell-selected' : ''}`}
        click={this.handleCellClick}>
      <span class="sheet-cell-value" />
    </td>
  )
}
```

**WHY pills**: selectors [WHY #5], `Object.is()` [WHY #6], broken code navigation [WHY #7]

**This is where the Casualties panel diverges**. Prose:

> Click cell B3. In React, `select('B3')` calls `set({ activeAddress: 'B3' })`. Zustand runs every subscriber's selector. All 200 `SheetCell` components subscribe to `(s) => s.activeAddress`. The old value was `null`, the new value is `'B3'`. `Object.is('B3', null)` is `false`. **All 200 component functions re-execute.**
>
> Every `useState`, every `useRef`, every local variable in all 200 functions -- re-declared from scratch. React diffs all 200 virtual DOM trees against their previous versions. It finds that 198 cells are identical, 1 cell gained a CSS class, 1 cell lost it. Two DOM mutations. But the CPU did the work of 200 full function re-executions and 200 virtual DOM diffs to arrive at 2 changes.
>
> In Gea, the compiler saw `sheetStore.activeAddress === this.props.address` and generated a patch. When `activeAddress` changes, the patch evaluates the boolean on each cell. Only 2 cells flip from `true` to `false` or vice versa. Only 2 DOM mutations fire. The other 198 cells are completely untouched -- no function runs, no diff, nothing.

**Casualties panel after one click**: React: 400 (200 mount + 200 re-render) / ~4ms. Gea: 202 (200 mount + 2 patches) / ~0.3ms.

The timing counter starts ticking. The reader sees not just _how many_ re-executions happened, but _how long_ the browser spent on framework work for a single click. This is the first moment of "wait, what?"

---

### Step 4 -- "Auto-focus"

**Feature**: When a cell is selected, it should receive keyboard focus automatically.

**React** -- `useEffect` in the `Sheet` component:

```tsx
export function Sheet() {
  const active = useSheetStore((s) => s.activeAddress)

  useEffect(() => {                    // WHY useEffect?
    if (!active) return
    queueMicrotask(() => {
      const el = document.querySelector(`[data-address="${active}"]`)
      el?.focus()
    })
  }, [active])                         // WHY [active] dependency array?

  return ( /* ... grid ... */ )
}
```

**Gea** -- `observe()` in the `created` lifecycle:

```tsx
export default class Sheet extends Component {
  created() {
    sheetStore.observe('activeAddress', (address) => {
      if (address) {
        queueMicrotask(() => {
          document.querySelector(`[data-address="${address}"]`)?.focus()
        })
      }
    })
  }

  template() { return ( /* ... grid ... */ ) }
}
```

**WHY pills**: `useEffect` [WHY #7], `[active]` dependency array [WHY #8]

**Prose**:

> In React, a function component is a _pure function_ -- it takes props and returns JSX. It's not supposed to "do" anything. But focusing a DOM element IS doing something. So you need `useEffect` -- an escape hatch that says "after you've rendered, run this side effect."
>
> And then the dependency array: `[active]`. This tells React: "only re-run this effect when `active` changes." If you forget the array, the effect runs on _every_ render. If you pass an empty array `[]`, it runs once on mount and never again. If you accidentally include a variable that changes often, the effect fires too frequently. Getting this wrong is the #1 source of React bugs.
>
> In Gea, `observe()` is a callback that fires when a specific store property changes. No dependency arrays. No render cycle to escape from. The component is a living object -- it can just _do things_.

**Casualties panel note**: The `Sheet` component also re-renders on every selection change (because it subscribes to `activeAddress` via its own selector). This re-render does nothing useful -- the grid's HTML structure doesn't change. But the function body still runs. The casualties count for `Sheet` starts climbing alongside `SheetCell`.

---

### Step 5 -- "Keyboard Navigation"

**Feature**: Arrow keys move the selection up/down/left/right.

This step adds `moveSelection()` to the store and a `keydown` handler to each cell. The store code is similar in both frameworks (application logic, not framework ceremony). But the **casualties accelerate**: every arrow press triggers `select()`, which changes `activeAddress`, which re-executes all 200 `SheetCell` functions plus `Sheet`.

**Prose**:

> Hold down the right arrow key. In the React version, every key press re-runs 202 component functions. Press it 50 times and you've caused 10,100 function re-executions for what amounts to moving a blue border across the screen.
>
> In Gea, each arrow press patches 2 cells. 50 presses = 100 patches. The other 198 cells never run a line of code.

Include a **"Run 50 moves" button** in each demo.

**Casualties panel after 50 arrow presses**: React: ~10,500 re-executions / cumulative ~200ms. Gea: ~300 patches / cumulative ~6ms. The timing counter tells the story: React spent 200ms of CPU time moving a blue border across the screen. Gea spent 6ms.

---

### Step 6 -- "Inline Editing: The Function Scope Problem"

**Feature**: Double-click a cell to open an inline `<input>`. Type to edit. Press Enter to commit, Escape to cancel.

This is where React's concept count explodes. The developer needs to track local state (`editing`, `editBuffer`) and hold DOM references (`inputRef`, `tdRef`). In a normal language, these are local variables. In React, local variables die on every re-render. So:

**React**:

```tsx
export function SheetCell({ address }: { address: string }) {
  const [editing, setEditing] = useState(false) // WHY useState?
  const [editBuffer, setEditBuffer] = useState('') // WHY ANOTHER useState?
  const inputRef = useRef<HTMLInputElement>(null) // WHY useRef?
  const tdRef = useRef<HTMLTableCellElement>(null) // WHY ANOTHER useRef?

  const activeAddress = useSheetStore(s => s.activeAddress)
  const cellRaw = useSheetStore(s => s.cells[address] ?? '')
  const computed = useSheetStore(s => s.computed[address])
  const select = useSheetStore(s => s.select)
  const moveSelection = useSheetStore(s => s.moveSelection)
  const setBarDraft = useSheetStore(s => s.setBarDraft)
  const setCellRaw = useSheetStore(s => s.setCellRaw)
  // 8 separate useSheetStore calls = 8 subscriptions per cell
  // 200 cells x 8 = 1,600 active subscriptions

  // ... 140 more lines
}
```

**Gea**:

```tsx
export default class SheetCell extends Component {
  declare props: SheetCellProps

  editing = false
  editBuffer = ''
  inputEl: HTMLInputElement | null = null

  // ... methods that use `this.editing`, `this.editBuffer`, `this.inputEl`
  // They just work because the object LIVES.
}
```

**WHY pills**: `useState` [WHY #9], `useRef` [WHY #10], hook ordering rules [WHY #11]

**Prose**:

> Look at the top of the React component. 2 `useState` calls. 2 `useRef` calls. 8 `useSheetStore` selectors. That's 12 hook calls before a single line of application logic. And these hooks have _rules_: they must be called in the same order every render, they can't be inside conditionals, they can't be after early returns. Violate these rules and React silently corrupts your state.
>
> Now look at the Gea component. Three class fields: `editing`, `editBuffer`, `inputEl`. They're just... properties. They persist because the object persists. There are no rules about ordering. You can use them anywhere, in any order, conditionally, in loops. It's just JavaScript.
>
> This is where the signal-to-noise ratio collapses in React. How much of this code is _your application logic_ vs. _framework ceremony_? Count the hooks and selectors. Count the actual business logic. The ratio is roughly 1:1 -- half of every component is overhead.

---

### Step 7 -- "Editing Callbacks: The Dependency Trap"

**Feature**: The `startEdit` and `beginEditFromKey` functions that open the inline editor.

**React** -- [SheetCell.tsx](examples/sheet-editor-react/SheetCell.tsx) lines 23-47:

```tsx
const startEdit = useCallback((): void => {
  // WHY useCallback?
  if (editing) return
  setEditing(true)
  const buf = useSheetStore.getState().cells[address] ?? '' // WHY getState()?
  setEditBuffer(buf)
  queueMicrotask(() => {
    inputRef.current?.focus()
    inputRef.current?.setSelectionRange(buf.length, buf.length)
  })
}, [address, editing]) // WHY [address, editing]?

const beginEditFromKey = useCallback(
  (key: string): void => {
    if (editing) return
    setEditing(true)
    queueMicrotask(() => {
      inputRef.current?.focus()
    })
    setEditBuffer(key)
    setBarDraft(key)
  },
  [editing, setBarDraft]
) // WHY [editing, setBarDraft]?
```

**Gea** -- [sheet-cell.tsx](examples/sheet-editor/sheet-cell.tsx) lines 16-36:

```tsx
startEdit(): void {
  if (this.editing) return
  this.editing = true
  this.editBuffer = sheetStore.cells[this.props.address] ?? ''
  queueMicrotask(() => {
    this.inputEl?.focus()
    this.inputEl?.setSelectionRange(this.editBuffer.length, this.editBuffer.length)
  })
}

beginEditFromKey(key: string): void {
  if (this.editing) return
  this.editing = true
  queueMicrotask(() => { this.inputEl?.focus() })
  this.editBuffer = key
  sheetStore.setBarDraft(key)
}
```

**WHY pills**: `useCallback` [WHY #12], dependency arrays on callbacks [WHY #13], `getState()` [WHY #14]

**Prose**:

> Look at `startEdit` in React. The developer needs `cells[address]` to populate the edit buffer. Three options, all bad:
>
> **(a)** Add `useSheetStore((s) => s.cells[address])` -- that's subscription #9. Now the component re-renders on every keystroke in this cell AND re-renders trigger callback recreation AND...
>
> **(b)** Put `cells` in the `useCallback` dependency array -- now `startEdit` is re-created every time any cell's data changes. The memoization is defeated.
>
> **(c)** Use `useSheetStore.getState().cells[address]` -- an imperative escape hatch that reads state outside React's awareness. No subscription, no dependency. But you have to _know_ this API exists. This is expert-level Zustand.
>
> The developer picks (c). It works. But notice what just happened: the framework's reactivity model was so constraining that the developer had to _escape_ it to do something simple.
>
> In Gea, `sheetStore.cells[this.props.address]` is a plain property read. `this` is stable. `sheetStore` is a module import. No stale closures. No escape hatches. No dependency arrays. It just works.

---

### Step 8 -- "The Formula Bar: More Subscriptions"

**Feature**: A text input above the grid. Shows the active cell's address and content. Typing updates a draft; Enter commits.

**React** -- [FormulaBar.tsx](examples/sheet-editor-react/FormulaBar.tsx):

```tsx
export function FormulaBar() {
  const addr = useSheetStore(s => s.activeAddress) ?? '—'
  const barDraft = useSheetStore(s => s.barDraft)
  const setBarDraft = useSheetStore(s => s.setBarDraft)
  const commitBar = useSheetStore(s => s.commitBar)
  // 4 selectors for a 32-line component
  // ...
}
```

**Gea** -- [formula-bar.tsx](examples/sheet-editor/formula-bar.tsx):

```tsx
export default function FormulaBar() {
  const addr = sheetStore.activeAddress ?? '—'
  return (
    <div class="formula-bar">
      <label>Cell {addr}</label>
      <input
        value={sheetStore.barDraft}
        input={e => sheetStore.setBarDraft(e.currentTarget.value)}
        keydown={e => {
          if (e.key === 'Enter') sheetStore.commitBar()
        }}
      />
    </div>
  )
}
```

**WHY pills**: (none new -- but code navigation [WHY #7] recurs here: 4 selectors, none Cmd-clickable to their definitions)

**Prose**:

> The React FormulaBar has 4 selectors. Each creates a subscription. When the user types in the formula bar, `barDraft` changes, and the FormulaBar re-renders (correctly). But the `SheetCell` components also subscribe to `setBarDraft` (selector #7 of 8). Does every cell re-render on every keystroke? No -- because `setBarDraft` is a _stable function reference_, so the selector returns the same value. But the developer must _understand_ this to be confident. What if they'd written `(s) => s.barDraft` inside SheetCell? Then yes, all 200 cells would re-render on every keystroke.
>
> There's also a broken developer experience. In the React code, `select(address)` in the JSX comes from `useSheetStore((s) => s.select)`. Try to Cmd-click (or Ctrl-click) on `select` to go to its definition. Your IDE can't trace through the generic hook and selector indirection. You land on the local `const`, not on the store method. In Gea, `sheetStore.select(this.props.address)` is a direct method call -- Cmd-click lands exactly on the method definition in the store.
>
> Selectors don't just cost performance. They cost _navigability_.

---

### Step 9 -- "Saving Data: The Immutability Tax"

**Feature**: `setCellRaw()` saves a typed value to a cell. `commitBar()` saves the formula bar draft.

**React + Zustand** -- [sheet-store.ts](examples/sheet-editor-react/sheet-store.ts) lines 146-154:

```ts
setCellRaw: (address, raw) => {
  const { activeAddress, recalc } = get()
  set((s) => {                                         // WHY set updater?
    const next = { ...s.cells, [address]: raw }        // WHY spread copy?
    const barDraft = activeAddress === address ? raw : s.barDraft
    return { cells: next, barDraft }
  })
  recalc()
},
```

**Gea** -- [sheet-store.ts](examples/sheet-editor/sheet-store.ts) lines 119-124:

```ts
setCellRaw(address: string, raw: string): void {
  this.cells[address] = raw
  if (this.activeAddress === address) this.barDraft = raw
  this.recalc()
}
```

**WHY pills**: immutability / spread copy [WHY #16]

**Prose**:

> `{ ...s.cells, [address]: raw }`. This creates a brand new object by copying every key-value pair from `cells`, then overriding one entry. With 200 cells, that's 200 property copies to change 1 value. With 10,000 cells (a real spreadsheet), it's 10,000.
>
> This is the _immutability tax_. React-ecosystem state libraries use reference equality to detect changes. `Object.is(oldCells, newCells)` must return `false` for subscribers to update. The only way to make that happen is to create a new object. Every time. For every mutation.
>
> In Gea, `this.cells[address] = raw` is a single property set. The proxy intercepts it, knows exactly what changed (one key in the `cells` record), and patches only the DOM nodes that read `cells[address]`. O(1) work. No copies. No allocations.

---

### Step 10 -- "The Formula Engine: Custom Equality"

**Feature**: Cells starting with `=` are formulas. `=A1+B2`, `=SUM(A1:A10)`. The engine evaluates them with topological sort and stores computed results.

The formula engine itself (parsing, evaluation, dependency graph) is identical in both -- pure computation, no framework code. The interesting part is how `computed` results get stored and propagated.

**React** -- [sheet-store.ts](examples/sheet-editor-react/sheet-store.ts) lines 157-187:

```ts
recalc: () => {
  // ... evaluate formulas, build nextComputed ...
  for (const addr of order) {
    nextComputed[addr] = sameComputedCell(prevComputed[addr], next)
      ? prevComputed[addr]!   // reuse old reference if value unchanged
      : next                  // new reference if value changed
  }
  set({ computed: nextComputed })   // replace entire record
},
```

**Gea** -- [sheet-store.ts](examples/sheet-editor/sheet-store.ts) lines 155-189:

```ts
recalc(): void {
  // ... same evaluation ...
  this.computed = nextComputed   // direct assignment
}
```

**WHY pills**: `sameComputedCell()` [WHY #17]

**Prose**:

> `set({ computed: nextComputed })` replaces the entire `computed` record with a new object. Every cell's selector `(s) => s.computed[address]` runs. For cells whose value didn't change, the developer carefully reuses the old reference (`sameComputedCell` check), so `Object.is` returns `true` and those cells skip re-render.
>
> But the developer had to _write_ `sameComputedCell()` -- a custom equality function that knows the shape of `ComputedCell`. Forget a field, and you get phantom re-renders. Forget the function entirely, and every recalc re-renders all 200 cells even if only one formula result changed.
>
> In Gea, `this.computed = nextComputed` triggers the proxy, which diffs the old and new records internally. Only cells whose `computed[address]` actually changed get patched. The developer doesn't write equality functions. Doesn't think about reference identity. Doesn't worry about selector granularity.

---

### Step 11 -- "The Naive Version: The Beginner's Trap"

**Feature**: No new feature. We show what happens when a beginner writes the simplest possible React code.

```tsx
// Naive React: no selectors at all
export function SheetCell({ address }) {
  const store = useSheetStore() // subscribes to EVERYTHING
  const selected = store.activeAddress === address
  // ...
}
```

Switch the React demo to `?mode=naive`. Every `set()` call -- `select()`, `setBarDraft()`, `setCellRaw()`, `recalc()` -- re-renders **every** component. Typing one character into the formula bar re-renders all 200 cells. Moving selection re-renders everything twice (once for `activeAddress`, once for `barDraft`).

**Prose**:

> This is what a beginner writes. No selectors, no `Object.is` knowledge, just "give me the store." It's the most natural code. And it's a performance disaster.
>
> In Gea, the beginner's code looks _exactly the same_ as the expert's code -- because there's no subscription API to get wrong. You write `sheetStore.barDraft` in the formula bar and `sheetStore.cells[address]` in the cell. The compiler figures out the rest. There is no naive version. There's just _the_ version.

**Casualties panel**: In naive mode, watch the numbers _explode_. Every user action causes 200+ re-executions.

---

### Step 12 -- "The Fix Ladder"

**Feature**: No new feature. We show what the React developer would need to do to _fix_ the performance problems from steps 3-10.

The fixes, each one a new concept:

1. **Boolean selector**: `(s) => s.activeAddress === address` -- turns 200 re-renders into 2 for selection. But the developer must _know_ that subscribing to shared scalars is a trap.
2. **Custom equality on `computed`**: `useSheetStore((s) => s.computed[address], sameComputedCell)` -- prevents phantom re-renders on recalc.
3. `**React.memo**`: wrap `SheetCell` to skip re-renders when props haven't changed. Another concept, another wrapper.
4. `**useShallow**`: from `zustand/react/shallow` for multi-field selectors. Another import, another concept.
5. **Store splitting**: break the monolithic store into `useCellStore`, `useSelectionStore`, `useFormulaStore`. Rewrites the entire data layer.

Each fix is 1-3 lines of code. But each one requires the developer to _diagnose_ the problem, _understand_ the mechanism, and _choose_ the right tool. In Gea, all of this is handled by the compiler at build time. The developer's job is to write the application logic. The framework's job is performance.

---

### Step 13 -- "The Verdict"

**The Complexity Chart**: A visual chart rendered in the page showing new framework-specific concepts introduced at each build step.

```
                         ┌─ WHY pills accumulate
                         │
Step    React+Zustand    │    Gea
──────────────────────────────────────
 1  ·                    │  ·             (className)
 2  ····                 │  ·             (set, get, set-updater, immutability rule)
 3  ···                  │                (selectors, Object.is, subscriptions)
 4  ···                  │                (useEffect, dep arrays, cleanup)
 5                       │
 6  ····                 │                (useState x2, useRef x2, hook ordering)
 7  ···                  │                (useCallback, callback deps, getState)
 8  ·                    │                (navigability cost)
 9  ··                   │                (immutability, spread copies)
10  ·                    │                (custom equality)
──────────────────────────────────────
    17 WHY pills              0 WHY pills
```

React's line curves up. Gea's is flat after step 2. Every WHY pill is a place where the developer had to learn something that exists _only because of the framework's architecture_ -- not because of the problem being solved.

**Final Casualties comparison**: After a session of clicking, navigating, editing, and typing formulas:

- React: tens of thousands of component function re-executions
- Gea: a few hundred targeted patches

**Closing prose**:

> React isn't bad. It proved that declarative UI could work at scale. It inspired every framework that followed, including Gea.
>
> But somewhere along the way, the complexity became normal. We learned `useState` and `useEffect` and `useCallback` and dependency arrays and selectors and `Object.is` and custom equality functions and `getState()` escape hatches. We learned 17 concepts that exist only to work around the consequences of one design choice: that component functions re-run on every update.
>
> What if that choice was the wrong one?
>
> In Gea, components live. State is just properties. Methods are just methods. There are no dependency arrays because there are no stale closures. There's no immutability tax because the proxy tracks mutations. There are no selectors because the compiler tracks what each template reads.
>
> The spreadsheet we just built has the same features, the same CSS, the same behavior. But the Gea version has zero WHY pills. The developer never once had to ask: "why do I have to do this?"

---

## Implementation plan

### 1. Vendor the React example

- Copy source from `/Users/dashersw/Projects/Code/github/dashersw/sheet-editor-react` (excluding `node_modules`) to `examples/sheet-editor-react/`.
- Create standalone `package.json` with `react`, `react-dom`, `zustand`, `vite`, `@vitejs/plugin-react`.
- Copy shared `styles.css` and adjust theme CSS import.
- Add `vite.config.ts` with configurable `base`.

### 2. Add `?step=N` feature flags to both demos

Rather than building 13 separate apps, the final versions support a `?step=N` query parameter:

- `?step=1`: Only the static grid renders. Store/selection/editing features are disabled.
- `?step=3`: Grid + store + selection (no keyboard nav, no editing, no formulas).
- `?step=6`: Adds keyboard nav + inline editing.
- `?step=10`: Full features.
- No param: full features (same as `?step=10`).

Implementation: wrap features in `if (step >= N)` guards in the store and components. For the React demo, also support `?mode=naive|current|fixed` to switch subscription strategies.

### 3. Casualties panel + interaction timer

**Casualties counter**:

- A module-level `Map<string, number>` imported into each component file.
- **React**: incremented at the very top of each component function body (before any hooks): `casualties.set('SheetCell', (casualties.get('SheetCell') ?? 0) + 1)`.
- **Gea**: incremented in the component constructor (mount count) and in each observer/patch callback (patch count).

**Interaction timer**:

- Create a shared `measure()` wrapper (in a `timing.ts` module) that records `performance.now()` before calling the action and uses `requestAnimationFrame` to detect settlement.
- Monkey-patch all store action entry points at app startup:
  - **React**: `const origSelect = useSheetStore.getState().select; useSheetStore.setState({ select: (addr) => measure(() => origSelect(addr)) })` -- and similarly for `moveSelection`, `setCellRaw`, `commitBar`, `setBarDraft`.
  - **Gea**: `const origSelect = sheetStore.select.bind(sheetStore); sheetStore.select = (addr) => measure(() => origSelect(addr))` -- same pattern.
- Track two numbers: `lastInteraction` (reset per action) and `cumulative` (running total).

**Floating panel**:

- Rendered as vanilla DOM (`document.createElement`), appended to `document.body`.
- Styled `position: fixed; bottom: 16px; right: 16px; z-index: 9999`.
- Updated via a `requestAnimationFrame` loop reading from the counter map + timing variables.
- NOT rendered inside React to avoid interference.
- Shows: per-component casualty breakdown, last interaction time, cumulative time.

### 4. "Run 50 moves" button

- Both demos: a small toolbar above the sheet with a "Run 50 moves" button.
- On click: calls `moveSelection(1, 0)` 50 times with `requestAnimationFrame` pacing (one move per frame).
- After completion: the Casualties panel shows final tallies + total wall-clock time for the batch.
- The cumulative timer captures the full cost of 50 moves.

### 5. Build script

- `scripts/build-sheet-comparison-demos.mjs`:
  - Build `examples/sheet-editor` with `base: '/docs/sheet-comparison/gea/'`, `outDir: 'docs/public/sheet-comparison/gea/'`.
  - Build `examples/sheet-editor-react` with `base: '/docs/sheet-comparison/react/'`, `outDir: 'docs/public/sheet-comparison/react/'`.
- Wire into `docs:build` in root `package.json`.

### 6. Write the VitePress page

- Create [docs/comparison/sheet-editor-deep-dive.md](docs/comparison/sheet-editor-deep-dive.md).
- `layout: page`, full-width styling (pattern from [docs/gea-ui/showcase.md](docs/gea-ui/showcase.md)).
- **Top section**: two full-featured iframes side-by-side with Casualties panel.
- **Steps 1-13**: each step has:
  - A step heading and feature description.
  - Side-by-side code blocks (React left, Gea right).
  - Step-specific iframe embeds (using `?step=N` param) where the reader can interact and see casualties grow.
  - WHY pill callouts (styled as expandable `<details>` elements or custom Vue components).
  - Prose commentary in the tone described above.
- **Complexity chart** at the end (HTML/CSS bar chart or small inline visualization).
- WHY pill styling: small blue badges `[WHY?]` inline with code, expanding to show the explanation.

### 7. Navigation and cross-linking

- Add `{ text: 'Sheet Editor Deep Dive', link: '/comparison/sheet-editor-deep-dive' }` to the Comparison section in [docs/.vitepress/config.ts](docs/.vitepress/config.ts) sidebar (line ~128).
- Add to [docs/SUMMARY.md](docs/SUMMARY.md).
- Add cross-link from [docs/comparison/react-vs-gea.md](docs/comparison/react-vs-gea.md).

### Key files to create/modify

- **New**: `examples/sheet-editor-react/` (entire directory)
- **New**: `docs/comparison/sheet-editor-deep-dive.md`
- **New**: `scripts/build-sheet-comparison-demos.mjs`
- **Modify**: `examples/sheet-editor/` (add casualties counter + `?step=N` support)
- **Modify**: `docs/.vitepress/config.ts` (sidebar entry)
- **Modify**: `docs/SUMMARY.md` (TOC entry)
- **Modify**: `docs/comparison/react-vs-gea.md` (cross-link)
- **Modify**: `package.json` (docs:build script)
