import { useEffect, useRef } from 'react'
import { buildSessionSummary, flushSessionSnapshot, resolveTelemetryEndpoint, shouldRecord } from './tracker.js'

// Keeps the server copy of the current session up to date, so a tester who closes the tab midway still leaves a row:
//  - a snapshot 3 s after the last event (debounced, while they use the app)
//  - a beacon when the page is hidden or closed (switching apps on a phone, closing the tab)
// Does nothing without an endpoint, and flushSessionSnapshot only sends sessions the tester was told are recorded.
export function useSessionSync(state) {
  const ref = useRef(state)
  ref.current = state
  const endpoint = resolveTelemetryEndpoint()

  const count = state.events.length
  useEffect(() => {
    if (!endpoint || !count) return undefined
    const t = setTimeout(() => {
      const summary = buildSessionSummary(ref.current)
      if (shouldRecord(summary)) flushSessionSnapshot(summary)
    }, 3000)
    return () => clearTimeout(t)
  }, [endpoint, count, state.session])

  useEffect(() => {
    if (!endpoint) return undefined
    const send = () => {
      const s = ref.current
      const summary = buildSessionSummary(s, s.sim?.completed ? 'completed' : 'abandoned')
      if (shouldRecord(summary)) flushSessionSnapshot(summary, { beacon: true })
    }
    const onVis = () => { if (document.visibilityState === 'hidden') send() }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('pagehide', send)
    return () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('pagehide', send) }
  }, [endpoint])
}
