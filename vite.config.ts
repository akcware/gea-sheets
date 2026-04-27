import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { geaPlugin as createGeaPlugin } from '@geajs/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { stripGeaHmrPlugin } from './vite-plugin-strip-gea-hmr'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Scope the gea plugin to only transform src/gea/** files
function geaPlugin(): Plugin {
  const plugin = createGeaPlugin() as unknown as Plugin & { transform?: Function }
  const originalTransform = plugin.transform
  return {
    ...plugin,
    transform(code: string, id: string, opts?: unknown) {
      if (!id.includes('/src/gea/')) return null
      return originalTransform?.call(this, code, id, opts) ?? null
    }
  }
}

export default defineConfig({
  root: __dirname,
  plugins: [
    geaPlugin(),
    // Strip Gea HMR in dev; must run in the same phase as Gea (not `enforce: 'post'`) or transforms may not run.
    stripGeaHmrPlugin(),
    react({
      include: /\/src\/react\//
    }),
    tailwindcss()
  ],
  optimizeDeps: {
    entries: ['src/**/*.ts', 'src/**/*.tsx']
  },
  server: {
    port: 5300,
    open: false,
    /** Examples: no HMR — full reload on change; React plugin skips Fast Refresh when this is false. */
    hmr: false
  }
})
