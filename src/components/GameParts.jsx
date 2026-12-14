import React from 'react'
import { dateLabel, dateTile } from '../lib/sim.js'
import './game.css'

// Small pieces shared by the tester test's screens (SimIntro, SimOverlay, SimSurvey). The test layer has its own look
// (ink, paper, marigold: see game.css) so testers can always tell "the story" from "the app", in both versions.

// The test's clock as a tear-off calendar tile.
export function CalTile({ iso, lg = false, className = '' }) {
  const t = dateTile(iso)
  return (
    <span className={`g-cal ${lg ? 'lg' : ''} ${className}`} aria-label={dateLabel(iso)}>
      <span className="g-cal-m">{t.month}</span>
      <span className="g-cal-d">{t.day}</span>
      {lg && <span className="g-cal-w">{t.weekday}</span>}
    </span>
  )
}

// "**bold**" → <b>bold</b> for the texts in sim.js
export function rich(text) {
  return String(text).split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <React.Fragment key={i}>{part}</React.Fragment>))
}
