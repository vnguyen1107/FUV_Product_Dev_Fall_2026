// Vercel's build command (see vercel.json).
// With CONVEX_DEPLOY_KEY set in Vercel (Project → Settings → Environment Variables), it first deploys the functions in
// convex/ and then builds the site with VITE_CONVEX_URL pointing at that deployment, so test sessions are saved there.
// Without the key (or on preview deployments), it only builds the site, and session data stays in each browser.
import { execSync } from 'node:child_process'
const run = (cmd) => execSync(cmd, { stdio: 'inherit' })
if (process.env.CONVEX_DEPLOY_KEY && process.env.VERCEL_ENV !== 'preview') {
  run('npx convex deploy --cmd "npm run build:web" --cmd-url-env-var-name VITE_CONVEX_URL')
} else {
  console.log('Building without Convex (no CONVEX_DEPLOY_KEY, or a preview deployment).')
  run('npm run build:web')
}
