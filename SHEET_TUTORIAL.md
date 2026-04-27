# Sheet tutorial: 11 Gea + 11 React projects

Each step is a **standalone** Vite app under `examples/`. **Casualties** and **timing** instrumentation are included in **every** step (no separate “demo-only” step).

| Step | Folder (Gea / React) | Feature focus |
|------|------------------------|---------------|
| 1 | `sheet-gea-01` / `sheet-react-01` | Static grid shell |
| 2 | `sheet-gea-02` / `sheet-react-02` | Store + raw cell text |
| 3 | `sheet-gea-03` / `sheet-react-03` | Formula results in cells |
| 4 | `sheet-gea-04` / `sheet-react-04` | Click to select + focus clicked cell |
| 5 | `sheet-gea-05` / `sheet-react-05` | + `activeAddress` → focus sync in Sheet |
| 6 | `sheet-gea-06` / `sheet-react-06` | + Arrow keys |
| 7 | `sheet-gea-07` / `sheet-react-07` | + Inline edit (no type-to-replace) |
| 8 | `sheet-gea-08` / `sheet-react-08` | + Type-to-replace |
| 9 | `sheet-gea-09` / `sheet-react-09` | Formula bar |
| 10 | `sheet-gea-10` / `sheet-react-10` | Same stack as 9; use for narrative split if needed |
| 11 | `sheet-gea-11` / `sheet-react-11` | Full reference (same instrumentation as all steps) |

**Ports:** Gea step *N* → `5320 + N`. React step *N* → `5420 + N`.

**Docs:** `npm run docs:build` runs `scripts/build-sheet-comparison-demos.mjs`, which outputs **`docs/public/sheet-comparison/gea-01` … `gea-11`** and **`react-01` … `react-11`**. Open **`docs/public/sheet-comparison/tutorial-index.html`** (e.g. via the VitePress site at `/docs/sheet-comparison/tutorial-index.html`) for links to all builds.

**E2E:** Playwright project `sheet-editor` → **`examples/sheet-gea-11`**.
