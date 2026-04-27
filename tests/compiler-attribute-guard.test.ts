import { describe, it, expect, beforeAll } from 'vitest'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { geaPlugin } from '@geajs/vite-plugin'

/**
 * The gea compiler generates setAttribute calls via two code paths:
 *
 * 1. __observe_<store>_<prop>  — observer methods on child components
 * 2. patch__<map>Item           — map-item patching for plain HTML elements in .map()
 *
 * For className, both paths guard with an equality check before writing.
 * For setAttribute, only the observer path (1) has the guard as of v1.0.20.
 * The map-item patch path (2) still calls setAttribute unconditionally
 * (line ~5922 in @geajs/vite-plugin/dist/index.js).
 *
 * This causes unnecessary DOM mutations when a store property changes
 * and the map is re-patched: every item gets setAttribute even when its
 * attribute value hasn't changed.
 */

const fixtureDir = resolve(__dirname, 'fixtures')

function extractMethodBody(code: string, methodName: string): string {
  const idx = code.indexOf(methodName)
  if (idx === -1) return ''
  let depth = 0
  let start = -1
  for (let i = idx; i < code.length; i++) {
    if (code[i] === '{') {
      if (start === -1) start = i
      depth++
    } else if (code[i] === '}') {
      depth--
      if (depth === 0) return code.slice(idx, i + 1)
    }
  }
  return code.slice(idx)
}

async function compileFixture(plugin: any, filename: string): Promise<string> {
  const filePath = resolve(fixtureDir, filename)
  const source = readFileSync(filePath, 'utf-8')
  const result = await plugin.transform.call({}, source, filePath)
  return result?.code ?? ''
}

describe('gea compiler: setAttribute guard', () => {
  let componentOutput: string
  let mapOutput: string

  beforeAll(async () => {
    const plugin = geaPlugin() as any

    // Register the store so the plugin recognises store imports
    await compileFixture(plugin, 'test-store.ts')

    // Compile a child component with dynamic tabIndex bound to a store property
    componentOutput = await compileFixture(plugin, 'test-cell.tsx')

    // Compile a component with a .map() of plain HTML elements with dynamic tabIndex
    mapOutput = await compileFixture(plugin, 'map-cell.tsx')
  })

  // ── Child component observer path ────────────────────────────────────

  describe('observer method on child component (__observe_*)', () => {
    it('generates an observer for the store property', () => {
      expect(componentOutput).toContain('__observe_testStore_activeId')
    })

    it('guards className with equality check', () => {
      const observer = extractMethodBody(componentOutput, '__observe_testStore_activeId')
      expect(observer).toMatch(/className\s*!==/)
    })

    it('guards setAttribute with getAttribute check', () => {
      const observer = extractMethodBody(componentOutput, '__observe_testStore_activeId')
      expect(observer).toContain('setAttribute')
      expect(observer).toMatch(/getAttribute\s*\(/)
    })
  })

  // ── Map-item patch path (line ~5922 in plugin) ───────────────────────

  describe('map-item patch method (patch__*Item)', () => {
    it('generates a patch method for map items', () => {
      expect(mapOutput).toMatch(/patch__\w+Item/)
    })

    it('guards className with equality check', () => {
      const patch = extractMethodBody(mapOutput, 'patch__')
      expect(patch).toMatch(/className\s*!==/)
    })

    it('should guard setAttribute with getAttribute check', () => {
      const patch = extractMethodBody(mapOutput, 'patch__')

      // patch DOES call setAttribute — this is the map-item attribute update
      expect(patch).toContain('setAttribute')

      // It SHOULD check getAttribute before calling setAttribute,
      // just like the observer method and __onPropChange do.
      //
      // This FAILS: the map-item patch path calls setAttribute
      // unconditionally without checking whether the attribute value
      // has actually changed. This is generated at line ~5922 in
      // @geajs/vite-plugin/dist/index.js.
      expect(patch).toMatch(/getAttribute\s*\(/)
    })
  })
})
