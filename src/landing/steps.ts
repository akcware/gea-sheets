export interface StepFile {
  name: string
  content: string
}

export interface Concept {
  name: string
  framework: 'gea' | 'react' | 'both'
  description: string
}

export interface Why {
  question: string
  framework: 'gea' | 'react' | 'both'
  answer: string
}

export interface Step {
  num: string
  title: string
  description: string
  geaFiles: StepFile[]
  reactFiles: StepFile[]
  concepts: Concept[]
  whys: Why[]
}

// --- Raw file imports (Vite ?raw) ---

// Step 01
import gea01_grid from '../gea/01/grid.ts?raw'
import gea01_sheet from '../gea/01/sheet.tsx?raw'
import gea01_sheetCell from '../gea/01/sheet-cell.tsx?raw'
import react01_grid from '../react/01/grid.ts?raw'
import react01_Sheet from '../react/01/Sheet.tsx?raw'
import react01_SheetCell from '../react/01/SheetCell.tsx?raw'

// Step 02
import gea02_store from '../gea/02/store.ts?raw'
import gea02_sheet from '../gea/02/sheet.tsx?raw'
import gea02_sheetCell from '../gea/02/sheet-cell.tsx?raw'
import react02_store from '../react/02/store.ts?raw'
import react02_Sheet from '../react/02/Sheet.tsx?raw'
import react02_SheetCell from '../react/02/SheetCell.tsx?raw'

// Step 03 (Click Selection + Focus)
import gea03_store from '../gea/03/store.ts?raw'
import gea03_sheet from '../gea/03/sheet.tsx?raw'
import gea03_sheetCell from '../gea/03/sheet-cell.tsx?raw'
import react03_store from '../react/03/store.ts?raw'
import react03_Sheet from '../react/03/Sheet.tsx?raw'
import react03_SheetCell from '../react/03/SheetCell.tsx?raw'

// Step 04 (Inline Editing)
import gea04_store from '../gea/04/store.ts?raw'
import gea04_sheet from '../gea/04/sheet.tsx?raw'
import gea04_sheetCell from '../gea/04/sheet-cell.tsx?raw'
import react04_store from '../react/04/store.ts?raw'
import react04_Sheet from '../react/04/Sheet.tsx?raw'
import react04_SheetCell from '../react/04/SheetCell.tsx?raw'

// Step 05 (Arrow Key Navigation)
import gea05_store from '../gea/05/store.ts?raw'
import gea05_sheet from '../gea/05/sheet.tsx?raw'
import gea05_sheetCell from '../gea/05/sheet-cell.tsx?raw'
import react05_store from '../react/05/store.ts?raw'
import react05_Sheet from '../react/05/Sheet.tsx?raw'
import react05_SheetCell from '../react/05/SheetCell.tsx?raw'

// Step 06 (Type-to-Replace)
import gea06_store from '../gea/06/store.ts?raw'
import gea06_sheet from '../gea/06/sheet.tsx?raw'
import gea06_sheetCell from '../gea/06/sheet-cell.tsx?raw'
import react06_store from '../react/06/store.ts?raw'
import react06_Sheet from '../react/06/Sheet.tsx?raw'
import react06_SheetCell from '../react/06/SheetCell.tsx?raw'

// Step 07 (Formula Evaluation)
import gea07_store from '../gea/07/store.ts?raw'
import gea07_sheet from '../gea/07/sheet.tsx?raw'
import gea07_sheetCell from '../gea/07/sheet-cell.tsx?raw'
import react07_store from '../react/07/store.ts?raw'
import react07_Sheet from '../react/07/Sheet.tsx?raw'
import react07_SheetCell from '../react/07/SheetCell.tsx?raw'

// Step 08
import gea08_store from '../gea/08/store.ts?raw'
import gea08_formulaBar from '../gea/08/formula-bar.tsx?raw'
import gea08_sheet from '../gea/08/sheet.tsx?raw'
import gea08_sheetCell from '../gea/08/sheet-cell.tsx?raw'
import react08_store from '../react/08/store.ts?raw'
import react08_FormulaBar from '../react/08/FormulaBar.tsx?raw'
import react08_Sheet from '../react/08/Sheet.tsx?raw'
import react08_SheetCell from '../react/08/SheetCell.tsx?raw'

// Step 09
import gea09_store from '../gea/09/store.ts?raw'
import gea09_formulaBar from '../gea/09/formula-bar.tsx?raw'
import gea09_sheet from '../gea/09/sheet.tsx?raw'
import gea09_sheetCell from '../gea/09/sheet-cell.tsx?raw'
import react09_store from '../react/09/store.ts?raw'
import react09_FormulaBar from '../react/09/FormulaBar.tsx?raw'
import react09_Sheet from '../react/09/Sheet.tsx?raw'
import react09_SheetCell from '../react/09/SheetCell.tsx?raw'

// Step 10
import gea10_store from '../gea/10/store.ts?raw'
import gea10_formulaBar from '../gea/10/formula-bar.tsx?raw'
import gea10_sheet from '../gea/10/sheet.tsx?raw'
import gea10_sheetCell from '../gea/10/sheet-cell.tsx?raw'
import react10_store from '../react/10/store.ts?raw'
import react10_FormulaBar from '../react/10/FormulaBar.tsx?raw'
import react10_Sheet from '../react/10/Sheet.tsx?raw'
import react10_SheetCell from '../react/10/SheetCell.tsx?raw'

export const steps: Step[] = [
  {
    num: '01',
    title: 'Static Grid Shell',
    description:
      'We start with pure structure\u2014a 10\u00d720 HTML table with column headers (A\u2013J) and row numbers. No state, no events, just the skeleton that every spreadsheet needs. Both frameworks render the same static grid from the same constants.',
    geaFiles: [
      { name: 'grid.ts', content: gea01_grid },
      { name: 'sheet.tsx', content: gea01_sheet },
      { name: 'sheet-cell.tsx', content: gea01_sheetCell },
    ],
    reactFiles: [
      { name: 'grid.ts', content: react01_grid },
      { name: 'Sheet.tsx', content: react01_Sheet },
      { name: 'SheetCell.tsx', content: react01_SheetCell },
    ],
    concepts: [
      {
        name: 'Living components',
        framework: 'gea',
        description:
          'Gea components are class instances that live as long as they are on screen. Created once, they hold state in properties and patch the DOM surgically when state changes.',
      },
      {
        name: 'Disposable functions',
        framework: 'react',
        description:
          'React components are plain functions called on every render. Each interaction re-executes the entire function\u2014recalculating variables, recreating closures, re-evaluating JSX. The framework then diffs the result to find what actually changed.',
      },
      {
        name: 'JSX',
        framework: 'both',
        description:
          'HTML-like syntax inside JavaScript. Both frameworks use it, but compile it differently.',
      },
      {
        name: 'Component composition',
        framework: 'both',
        description:
          'Building UIs by nesting components inside each other \u2014 App renders Sheet, Sheet renders SheetCell.',
      },
    ],
    whys: [
      {
        question: 'Why className instead of class?',
        framework: 'react',
        answer:
          "'class' is a reserved word in JavaScript. React uses className to avoid the conflict. Gea uses the native HTML attribute name directly.",
      },
      {
        question: 'Why export function instead of export default class?',
        framework: 'react',
        answer:
          "React embraced function components as the standard. They're simpler, compose better with hooks, and have no 'this' confusion.",
      },
    ],
  },
  {
    num: '02',
    title: 'Store + Raw Cell Text',
    description:
      'The store enters the picture. Gea uses a reactive class that extends Store; React uses Zustand\u2019s create(). Cells are keyed by address (e.g. "A1") and rendered as raw text. Type a number into the store and it appears in the grid.',
    geaFiles: [
      { name: 'store.ts', content: gea02_store },
      { name: 'sheet.tsx', content: gea02_sheet },
      { name: 'sheet-cell.tsx', content: gea02_sheetCell },
    ],
    reactFiles: [
      { name: 'store.ts', content: react02_store },
      { name: 'Sheet.tsx', content: react02_Sheet },
      { name: 'SheetCell.tsx', content: react02_SheetCell },
    ],
    concepts: [
      {
        name: 'Zustand',
        framework: 'react',
        description:
          'A minimal state management library. create() defines the store; useSheetStore() hooks into it from components.',
      },
      {
        name: 'Store pattern',
        framework: 'both',
        description:
          'Centralizing shared state in a single object rather than passing props through every component level. Gea uses a reactive class; React uses Zustand.',
      },
    ],
    whys: [
      {
        question: 'Why Zustand over useState?',
        framework: 'react',
        answer:
          'useState is local to one component. Zustand shares state across the entire app without prop drilling.',
      },
      {
        question: 'Why create() outside the component?',
        framework: 'react',
        answer:
          'The store is a singleton \u2014 created once, shared everywhere. Putting it inside a component would recreate it on every render.',
      },
    ],
  },
  {
    num: '03',
    title: 'Click Selection + Focus',
    description:
      'Click a cell and it highlights with a blue outline. The store tracks activeAddress, and the Sheet component auto-focuses the selected element. This is the first real interaction\u2014and the first place Gea\u2019s compile-time reactivity diverges from React\u2019s runtime diffing.',
    geaFiles: [
      { name: 'store.ts', content: gea03_store },
      { name: 'sheet.tsx', content: gea03_sheet },
      { name: 'sheet-cell.tsx', content: gea03_sheetCell },
    ],
    reactFiles: [
      { name: 'store.ts', content: react03_store },
      { name: 'Sheet.tsx', content: react03_Sheet },
      { name: 'SheetCell.tsx', content: react03_SheetCell },
    ],
    concepts: [
      {
        name: 'Synthetic events',
        framework: 'react',
        description:
          'React wraps native events in SyntheticEvent objects and uses delegation on the root element.',
      },
      {
        name: 'useEffect',
        framework: 'react',
        description:
          'A hook that runs side effects after render. Here it auto-focuses the selected cell when activeAddress changes.',
      },
      {
        name: 'activeAddress',
        framework: 'both',
        description:
          'A single source of truth for which cell is selected. The store owns it; components read it.',
      },
      {
        name: 'Focus management',
        framework: 'both',
        description:
          'Programmatically moving keyboard focus to match visual selection \u2014 essential for accessibility.',
      },
    ],
    whys: [
      {
        question: 'Why onClick instead of click?',
        framework: 'react',
        answer:
          "React's JSX uses camelCase event names (onClick, onKeyDown) to distinguish from native HTML attributes.",
      },
      {
        question: 'Why queueMicrotask for focus?',
        framework: 'both',
        answer:
          "The DOM element might not exist yet when state changes. queueMicrotask defers focus until after the current render completes.",
      },
    ],
  },
  {
    num: '04',
    title: 'Inline Editing',
    description:
      'Double-click, press Enter, or hit F2 to edit a cell in-place. An <input> replaces the display span, and Enter commits the value to the store. Escape cancels. The component gains local editing state (editing, editBuffer) alongside the global store.',
    geaFiles: [
      { name: 'store.ts', content: gea04_store },
      { name: 'sheet.tsx', content: gea04_sheet },
      { name: 'sheet-cell.tsx', content: gea04_sheetCell },
    ],
    reactFiles: [
      { name: 'store.ts', content: react04_store },
      { name: 'Sheet.tsx', content: react04_Sheet },
      { name: 'SheetCell.tsx', content: react04_SheetCell },
    ],
    concepts: [
      {
        name: 'useState',
        framework: 'react',
        description:
          "React's built-in hook for local component state. Returns [value, setter] pairs.",
      },
      {
        name: 'useCallback',
        framework: 'react',
        description:
          "Memoizes a function so it doesn't get recreated on every render. Important when passed as a prop.",
      },
      {
        name: 'useRef',
        framework: 'react',
        description:
          'A mutable container that persists across renders. Used here to hold a reference to the input DOM element.',
      },
      {
        name: 'Conditional rendering',
        framework: 'both',
        description:
          'Showing either the edit input or the display span based on the editing flag.',
      },
      {
        name: 'Inline editing pattern',
        framework: 'both',
        description:
          'Double-click or Enter to edit, Enter to commit, Escape to cancel. The cell becomes a text input temporarily.',
      },
    ],
    whys: [
      {
        question: 'Why useState for editing instead of the store?',
        framework: 'react',
        answer:
          "Edit state is local to one cell. It doesn't need to be shared globally \u2014 no other component cares if cell B2 is being edited.",
      },
      {
        question: 'Why useCallback?',
        framework: 'react',
        answer:
          'Without it, handleCellClick would be a new function object on every render. Components receiving it as a prop would re-render unnecessarily.',
      },
      {
        question: 'Why commitEdit on blur?',
        framework: 'both',
        answer:
          'When the user clicks away from a cell being edited, the edit should be saved \u2014 same as Excel behavior.',
      },
    ],
  },
  {
    num: '05',
    title: 'Arrow Key Navigation',
    description:
      'moveSelection() clamps to grid bounds and calls select(). The cell\u2019s keydown handler maps arrow keys to directional deltas. A small addition to the store, a small addition to the component\u2014the spreadsheet starts to feel navigable.',
    geaFiles: [
      { name: 'store.ts', content: gea05_store },
      { name: 'sheet.tsx', content: gea05_sheet },
      { name: 'sheet-cell.tsx', content: gea05_sheetCell },
    ],
    reactFiles: [
      { name: 'store.ts', content: react05_store },
      { name: 'Sheet.tsx', content: react05_Sheet },
      { name: 'SheetCell.tsx', content: react05_SheetCell },
    ],
    concepts: [
      {
        name: 'Keyboard event handling',
        framework: 'both',
        description:
          'Listening for keydown events to detect arrow keys, Enter, Escape, and printable characters.',
      },
      {
        name: 'moveSelection()',
        framework: 'both',
        description:
          'Translating key presses into grid coordinate changes, clamped to valid bounds.',
      },
      {
        name: 'preventDefault()',
        framework: 'both',
        description:
          "Stopping the browser's default behavior (scrolling on arrow keys) so the app can handle the key itself.",
      },
    ],
    whys: [
      {
        question: 'Why clamp to grid bounds?',
        framework: 'both',
        answer:
          'moveSelection adds deltaCol/deltaRow to the current position but must stay within 0..COLS-1 and 1..ROWS. Math.max/Math.min enforces this.',
      },
      {
        question: 'Why call select() inside moveSelection()?',
        framework: 'both',
        answer:
          'moveSelection computes the next address, then delegates to select() which updates activeAddress and barDraft. Single responsibility.',
      },
    ],
  },
  {
    num: '06',
    title: 'Type-to-Replace',
    description:
      'Start typing on a selected cell and the first keystroke replaces the content and opens the editor\u2014Excel-style. beginEditFromKey() sets the buffer to the pressed key and syncs it to the store\u2019s draft. A subtle but essential UX touch.',
    geaFiles: [
      { name: 'store.ts', content: gea06_store },
      { name: 'sheet.tsx', content: gea06_sheet },
      { name: 'sheet-cell.tsx', content: gea06_sheetCell },
    ],
    reactFiles: [
      { name: 'store.ts', content: react06_store },
      { name: 'Sheet.tsx', content: react06_Sheet },
      { name: 'SheetCell.tsx', content: react06_SheetCell },
    ],
    concepts: [
      {
        name: 'Type-to-replace',
        framework: 'both',
        description:
          'Pressing a printable key on a selected cell immediately opens the editor with that character, replacing any previous content.',
      },
      {
        name: 'Edit buffer sync',
        framework: 'both',
        description:
          "As the user types, the edit buffer is synced to the store's barDraft so the formula bar stays in sync.",
      },
    ],
    whys: [
      {
        question: 'Why is this a separate step from inline editing?',
        framework: 'both',
        answer:
          'Step 4 handles explicit edit triggers (Enter, F2, double-click). Type-to-replace is an implicit trigger \u2014 just start typing. Different UX pattern, different code path.',
      },
      {
        question: 'Why position cursor at index 1?',
        framework: 'both',
        answer:
          'The first character typed becomes the cell content. The cursor goes after it (position 1) so subsequent keystrokes append.',
      },
    ],
  },
  {
    num: '07',
    title: 'Formula Evaluation',
    description:
      'Cells starting with = are now formulas. A simple recalc() iterates every cell, evaluates expressions like =A1+B2 or =SUM(A1:A10), and stores the computed result. The formula engine handles arithmetic, cell references, ranges, and functions\u2014all in ~300 lines of pure TypeScript.',
    geaFiles: [
      { name: 'store.ts', content: gea07_store },
      { name: 'sheet.tsx', content: gea07_sheet },
      { name: 'sheet-cell.tsx', content: gea07_sheetCell },
    ],
    reactFiles: [
      { name: 'store.ts', content: react07_store },
      { name: 'Sheet.tsx', content: react07_Sheet },
      { name: 'SheetCell.tsx', content: react07_SheetCell },
    ],
    concepts: [
      {
        name: 'Computed/derived state',
        framework: 'both',
        description:
          'Values calculated from other state. A cell showing =A1+B2 derives its display value from two other cells.',
      },
      {
        name: 'recalc()',
        framework: 'both',
        description:
          'Recomputing all formula cells whenever any cell changes. Simple but correct \u2014 we optimize later in step 10.',
      },
      {
        name: 'Formula engine',
        framework: 'both',
        description:
          'A parser + evaluator that handles arithmetic, cell references (A1), ranges (A1:A10), and functions (SUM, AVG).',
      },
    ],
    whys: [
      {
        question: 'Why recalc everything on every change?',
        framework: 'both',
        answer:
          "It's the simplest correct approach. Formulas can depend on any cell, so we recompute them all. Step 10 adds topological sort to be smarter.",
      },
      {
        question: 'Why store computed results separately?',
        framework: 'both',
        answer:
          "Raw cell text ('=A1+B2') and its computed result ({kind:'num', value:42}) serve different purposes \u2014 editing vs display.",
      },
    ],
  },
  {
    num: '08',
    title: 'Formula Bar',
    description:
      'A dedicated input above the grid shows the selected cell\u2019s address and raw content. Edit there and press Enter to apply. The store gains commitBar(), and the app layout now includes a FormulaBar component. The spreadsheet is feature-complete.',
    geaFiles: [
      { name: 'store.ts', content: gea08_store },
      { name: 'formula-bar.tsx', content: gea08_formulaBar },
      { name: 'sheet.tsx', content: gea08_sheet },
      { name: 'sheet-cell.tsx', content: gea08_sheetCell },
    ],
    reactFiles: [
      { name: 'store.ts', content: react08_store },
      { name: 'FormulaBar.tsx', content: react08_FormulaBar },
      { name: 'Sheet.tsx', content: react08_Sheet },
      { name: 'SheetCell.tsx', content: react08_SheetCell },
    ],
    concepts: [
      {
        name: 'Formula bar',
        framework: 'both',
        description:
          "A persistent input above the grid showing the selected cell's address and raw content. An alternative way to edit cells.",
      },
      {
        name: 'commitBar()',
        framework: 'both',
        description:
          'Reads the formula bar input value and writes it to the active cell. A separate commit path from inline cell editing.',
      },
      {
        name: 'Two-way binding',
        framework: 'both',
        description:
          "The formula bar reflects the selected cell's content, and edits in either place update the same underlying data.",
      },
    ],
    whys: [
      {
        question: 'Why read from DOM in commitBar()?',
        framework: 'both',
        answer:
          "The formula bar input might have uncommitted changes that haven't been synced via input events. Reading the DOM ensures we get the latest value.",
      },
      {
        question: 'Why a separate FormulaBar component?',
        framework: 'both',
        answer:
          'Separation of concerns. The formula bar has its own layout, input handling, and commit flow \u2014 different from cell editing.',
      },
    ],
  },
  {
    num: '09',
    title: 'Complete Spreadsheet',
    description:
      'Zero new concepts. Everything from steps 1\u20138, working together. Click, navigate, edit, type formulas, use the formula bar\u2014it\u2019s all here. The store is simple and correct: linear recalc, fresh objects on every evaluation. Good enough for most apps. But can we do better?',
    geaFiles: [
      { name: 'store.ts', content: gea09_store },
      { name: 'formula-bar.tsx', content: gea09_formulaBar },
      { name: 'sheet.tsx', content: gea09_sheet },
      { name: 'sheet-cell.tsx', content: gea09_sheetCell },
    ],
    reactFiles: [
      { name: 'store.ts', content: react09_store },
      { name: 'FormulaBar.tsx', content: react09_FormulaBar },
      { name: 'Sheet.tsx', content: react09_Sheet },
      { name: 'SheetCell.tsx', content: react09_SheetCell },
    ],
    concepts: [],
    whys: [],
  },
  {
    num: '10',
    title: 'Optimized Store',
    description:
      'The store gets surgical. Topological sort ensures formulas evaluate in dependency order\u2014no more stale references. sameComputedCell() provides reference stability: if the result hasn\u2019t changed, the old object is reused, preventing unnecessary re-renders. Circular dependencies are detected and shown as #CIRC!.',
    geaFiles: [
      { name: 'store.ts', content: gea10_store },
      { name: 'formula-bar.tsx', content: gea10_formulaBar },
      { name: 'sheet.tsx', content: gea10_sheet },
      { name: 'sheet-cell.tsx', content: gea10_sheetCell },
    ],
    reactFiles: [
      { name: 'store.ts', content: react10_store },
      { name: 'FormulaBar.tsx', content: react10_FormulaBar },
      { name: 'Sheet.tsx', content: react10_Sheet },
      { name: 'SheetCell.tsx', content: react10_SheetCell },
    ],
    concepts: [
      {
        name: 'Topological sort',
        framework: 'both',
        description:
          'Evaluating formulas in dependency order so =B1 is computed before =C1 which references it. Prevents stale values.',
      },
      {
        name: 'Reference stability',
        framework: 'both',
        description:
          'Reusing the same object when the computed result hasn\u2019t changed. Prevents unnecessary re-renders in both frameworks.',
      },
      {
        name: 'sameComputedCell()',
        framework: 'both',
        description:
          'A custom equality check that compares kind+value instead of object identity. If the result is the same, keep the old reference.',
      },
      {
        name: 'Cycle detection',
        framework: 'both',
        description:
          'Detecting circular dependencies (A1\u2192B1\u2192A1) and showing #CIRC! instead of infinite-looping.',
      },
      {
        name: 'Custom equality in selectors',
        framework: 'react',
        description:
          "useStoreWithEqualityFn lets you define when a selected value has 'changed'. With sameComputedCell, unchanged formula results don't trigger re-renders.",
      },
    ],
    whys: [
      {
        question: 'Why does topological sort matter?',
        framework: 'both',
        answer:
          'Without it, =SUM(A1:A5) might evaluate before the cells it references. Simple linear iteration can produce wrong results for formula-chains.',
      },
      {
        question: 'Why reference stability?',
        framework: 'both',
        answer:
          'Both Gea and React use object identity (===) to detect changes. New object = re-render, even if the value inside is identical. sameComputedCell prevents this.',
      },
      {
        question: 'Why useStoreWithEqualityFn instead of useSheetStore?',
        framework: 'react',
        answer:
          'useSheetStore uses Object.is for equality. For computed cells, we need deep comparison \u2014 otherwise every recalc triggers 200 cell re-renders even when nothing changed.',
      },
    ],
  },
]
