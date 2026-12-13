// Static ES imports for Vite + vite-plugin-singlefile compatibility.
// All SVGs and PNGs are bundled/inlined automatically into dist/index.html & prototype.html.

import sceneSunrise from '../assets/scenes/scene-01-sunrise.svg'
import sceneMeadow from '../assets/scenes/scene-02-meadow.svg'
import sceneSunset from '../assets/scenes/scene-03-sunset-fire.svg'
import sceneGalaxy from '../assets/scenes/scene-04-galaxy-win.svg'
import sceneArctic from '../assets/scenes/scene-05-arctic-freeze.svg'
import sceneTetGold from '../assets/scenes/scene-06-tet-gold.svg'
import sceneInAppVault from '../assets/scenes/scene-07-inapp-vault.svg'

import streakFlame from '../assets/marks/streak-flame.svg'
import protectShield from '../assets/marks/streak-shield.svg' // "Bảo vệ chuỗi" (the Freeze)

import momoLogo from '../assets/momo-logo-clean.png'
import mascotWave from '../assets/momo-grain-wave.png'
import mascotPoseWave from '../assets/momo-pose-wave.png'
import mascotJoy from '../assets/momo-grain-spread-joy.png'
import mascotRun from '../assets/momo-grain-run.png'
import mascotJump from '../assets/momo-pose-jump.png'
import mascotCurious from '../assets/momo-pose-curious.png'
import mascotCheer from '../assets/momo-pose-cheer.png'

export const SCENES = {
  sunrise: sceneSunrise,
  meadow: sceneMeadow,
  sunset: sceneSunset,
  galaxy: sceneGalaxy,
  arctic: sceneArctic,
  tet: sceneTetGold,
  vault: sceneInAppVault,
}

export const MARKS = {
  flame: streakFlame,
  freeze: protectShield,
  logo: momoLogo,
}

export const MASCOTS = {
  wave: mascotWave,
  poseWave: mascotPoseWave,
  joy: mascotJoy,
  run: mascotRun,
  jump: mascotJump,
  curious: mascotCurious,
  cheer: mascotCheer,
}

export const STREAK_STAGES = [
  { key: 'start', shortLabel: '1. Chưa góp', label: 'Chưa góp' },
  { key: 'mid', shortLabel: '2. Góp một nửa', label: 'Góp một nửa +250k' },
  { key: 'urgent', shortLabel: '3. Sát hạn 6h', label: 'Sát hạn 6h' },
  { key: 'win', shortLabel: '4A. Chuỗi tăng', label: '4A Chuỗi tăng' },
  { key: 'freeze', shortLabel: '4B. Bảo vệ chuỗi', label: '4B Bảo vệ chuỗi' },
]

export function shortK(amount) {
  if (!amount) return '0đ'
  if (amount >= 1_000_000) {
    const tr = amount / 1_000_000
    return `${Number.isInteger(tr) ? tr : tr.toFixed(1).replace('.', ',')}tr`
  }
  return `${Math.round(amount / 1000)}k`
}
