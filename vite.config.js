import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Build modes:
//   single    → one-file build with the A/B switch (for user tests)  → prototype.html
//   single-b  → one-file build locked to version B "MoMo gốc"        → prototype-momo-goc.html
//   single-a  → one-file build locked to version A "MVP"             → prototype-mvp.html
// `npm run build:all` runs all three and copies them to the repo root.
const LOCK = { 'single-b': 'B', 'single-a': 'A' }

export default defineConfig(({ mode }) => ({
  plugins: mode.startsWith('single') ? [react(), viteSingleFile()] : [react()],
  define: { __LOCK_VARIANT__: JSON.stringify(LOCK[mode] || '') },
  server: { port: 5173, open: true },
}))
