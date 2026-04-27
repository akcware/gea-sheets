import type { Plugin } from 'vite'

/**
 * @geajs/vite-plugin injects HMR (registerHotModule, proxies, import.meta.hot) in dev.
 * Strip that output so compiled / runtime code matches production-style transforms.
 *
 * Register this plugin in the **normal** phase immediately after `geaPlugin()` — do not
 * set `enforce: 'post'`, or Vite may not invoke the transform for Gea modules.
 */
export function stripGeaHmrPlugin(): Plugin {
  return {
    name: 'strip-gea-hmr',
    transform(code, id) {
      const normalizedId = id.replace(/\\/g, '/')
      if (!normalizedId.includes('/src/gea/')) return null
      if (!/registerHotModule|virtual:gea-hmr|__vite__createHotContext|createHotComponentProxy/.test(code)) {
        return null
      }

      let out = stripViteClientHotPreamble(code)
      out = unwrapGeaProxyImports(out)
      out = stripGeaHmrModuleImports(out)
      out = stripImportMetaHotIfBlock(out)
      out = stripDanglingCreateHotProxy(out)

      if (out === code) return null
      return { code: out, map: null }
    }
  }
}

function stripViteClientHotPreamble(code: string): string {
  return code
    .replace(/import\s*\{[^}]*\bcreateHotContext\b[^}]*\}\s*from\s*["'][^"']*@vite\/client["'][^;]*;\s*/g, '')
    .replace(/import\.meta\.hot\s*=\s*__vite__createHotContext\s*\([^)]*\)\s*;?\s*/g, '')
}

/**
 * Match the `const X = createHotComponentProxy(new URL(...).href, __hmr_X)` declaration
 * regardless of where it sits in the file relative to the corresponding `import __hmr_X` —
 * Gea may insert it after JSDoc comments or other top-of-file statements.
 */
const geaProxyConstDecl =
  /const\s+(\w+)\s*=\s*createHotComponentProxy\s*\(\s*new\s+URL\s*\([^)]+\)\s*\.href\s*,\s*(__hmr_\w+)\s*\)\s*;?\s*\n?/g

/**
 * Unwrap `const X = createHotComponentProxy(...)` back to `import X from "..."` before removing
 * virtual:gea-hmr. Decoupled into two passes so comments or other statements between the
 * `import __hmr_X` line and the `const X = ...` line don't block the rewrite. The import's
 * original path is preserved — the URL inside `new URL(...)` is sometimes resolved differently
 * by Vite (relative `./foo` import vs. absolute `/src/.../foo.tsx` URL), and the import's
 * literal path is the one that actually loads the module.
 */
export function unwrapGeaProxyImports(code: string): string {
  const pairs: { name: string; hmrName: string }[] = []
  let out = code.replace(geaProxyConstDecl, (_full, name: string, hmrName: string) => {
    pairs.push({ name, hmrName })
    return ''
  })

  for (const { name, hmrName } of pairs) {
    const importRegex = new RegExp(
      `import\\s+${hmrName}\\s+from\\s+(['"])([^'"]+)\\1\\s*;?`,
      'g'
    )
    out = out.replace(importRegex, (_m, q: string, p: string) => `import ${name} from ${q}${p}${q};`)
  }

  return out
}

function stripGeaHmrModuleImports(code: string): string {
  return code
    .replace(/^\s*import\s*\{[^}]*\}\s*from\s*["'][^"']*virtual:gea-hmr["'][^;]*;\s*/gm, '')
    .replace(/^\s*import\s+\w+\s+from\s*["'][^"']*virtual:gea-hmr["'][^;]*;\s*/gm, '')
}

function stripImportMetaHotIfBlock(code: string): string {
  let result = code
  const re = /if\s*\(\s*import\.meta\.hot\s*\)\s*\{/g
  let match: RegExpExecArray | null
  while ((match = re.exec(result)) !== null) {
    const start = match.index
    const braceStart = result.indexOf('{', start)
    if (braceStart === -1) break
    let depth = 0
    let i = braceStart
    for (; i < result.length; i++) {
      const c = result[i]
      if (c === '{') depth++
      else if (c === '}') {
        depth--
        if (depth === 0) {
          const end = i + 1
          result = result.slice(0, start) + result.slice(end).replace(/^\s*\r?\n/, '')
          re.lastIndex = 0
          break
        }
      }
    }
  }
  return result
}

/**
 * If virtual:gea-hmr was stripped but unwrap missed (regex drift), `createHotComponentProxy`
 * is still referenced — fall back to the same decoupled unwrap so the build doesn't ship a
 * reference to an undefined helper.
 */
function stripDanglingCreateHotProxy(code: string): string {
  if (!code.includes('createHotComponentProxy')) return code
  return unwrapGeaProxyImports(code)
}
