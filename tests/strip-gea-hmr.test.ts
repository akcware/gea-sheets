import { describe, expect, it } from 'vitest'
import { unwrapGeaProxyImports } from '../vite-plugin-strip-gea-hmr'

describe('unwrapGeaProxyImports', () => {
  it('unwraps single-line proxy pattern', () => {
    const src = `import { x } from "virtual:gea-hmr";
import __hmr_C from './cell';
const C = createHotComponentProxy(new URL('./cell', import.meta.url).href, __hmr_C);
`
    const out = unwrapGeaProxyImports(src)
    expect(out).not.toContain('createHotComponentProxy')
    expect(out).toContain("import C from './cell'")
  })

  it('unwraps multiline proxy pattern', () => {
    const src = `import { x } from "virtual:gea-hmr";
import __hmr_C from './cell';
const C = createHotComponentProxy(
  new URL('./cell', import.meta.url).href,
  __hmr_C
);
`
    const out = unwrapGeaProxyImports(src)
    expect(out).not.toContain('createHotComponentProxy')
    expect(out).toContain("import C from './cell'")
  })

  it('unwraps Gea-resolved absolute URL + concat import.meta (Vite pipeline)', () => {
    // Named imports from virtual:gea-hmr are stripped later by stripGeaHmrModuleImports
    const src = `import __hmr_SheetCell from "./sheet-cell";
const SheetCell = createHotComponentProxy(new URL("/src/gea/01/sheet-cell.tsx", '' + import.meta.url).href, __hmr_SheetCell);
`
    const out = unwrapGeaProxyImports(src)
    expect(out).not.toMatch(/\bcreateHotComponentProxy\s*\(/)
    expect(out).toContain('import SheetCell from "./sheet-cell"')
  })

  it('unwraps proxy when a JSDoc comment sits between the import and the const', () => {
    const src = `import __hmr_SheetCell from "/src/gea/01/sheet-cell.tsx";
/** Step 1: static shell — no store yet. */
const SheetCell = createHotComponentProxy(new URL("/src/gea/01/sheet-cell.tsx", '' + import.meta.url).href, __hmr_SheetCell);
`
    const out = unwrapGeaProxyImports(src)
    expect(out).not.toMatch(/\bcreateHotComponentProxy\s*\(/)
    expect(out).toContain('import SheetCell from "/src/gea/01/sheet-cell.tsx"')
    expect(out).not.toContain('__hmr_SheetCell')
  })
})
