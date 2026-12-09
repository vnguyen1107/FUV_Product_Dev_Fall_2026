// Assembles the website that Vercel serves (folder web-dist/), from the three one-file builds:
//   /      → A/B build (use ?variant=A or ?variant=B, plus ?sim=1 for the 7-day simulation)
//   /mvp   → locked version A (MVP)
//   /goc   → locked version B (today's Quỹ)
//   /a, /b → tester links: the same locked builds, but the 7-day test starts by itself (intro → tasks → questions)
// Run by `npm run build:web` (after build:all). Search engines are told not to index it.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
rmSync('web-dist', { recursive: true, force: true })
mkdirSync('web-dist')
for (const [from, to] of [
  ['dist/index.html', 'web-dist/index.html'],
  ['dist-mvp/index.html', 'web-dist/mvp.html'],
  ['dist-momo/index.html', 'web-dist/goc.html'],
  ['dist-mvp/index.html', 'web-dist/a.html'],
  ['dist-momo/index.html', 'web-dist/b.html'],
]) {
  copyFileSync(from, to)
  console.log(`${from} → ${to}`)
}
writeFileSync('web-dist/robots.txt', 'User-agent: *\nDisallow: /\n')
console.log(process.env.VITE_CONVEX_URL ? `Session data → ${process.env.VITE_CONVEX_URL}` : 'No VITE_CONVEX_URL: this build keeps session data in the browser only.')
