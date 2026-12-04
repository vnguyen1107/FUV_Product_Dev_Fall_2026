// Copies the three one-file builds to the repo root (run by `npm run build:all`).
import { copyFileSync } from 'node:fs'
for (const [from, to] of [
  ['dist/index.html', 'prototype.html'],
  ['dist-momo/index.html', 'prototype-momo-goc.html'],
  ['dist-mvp/index.html', 'prototype-mvp.html'],
]) {
  copyFileSync(from, to)
  console.log(`${from} → ${to}`)
}
