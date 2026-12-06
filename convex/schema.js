import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

// One row per test session (upserted by sessionId), so a tester who closes the tab midway still leaves a row.
// `summary` is the whole object from src/lib/tracker.js → buildSessionSummary (metrics + the session's events).
export default defineSchema({
  sessions: defineTable({
    sessionId: v.string(),
    pid: v.string(),
    variant: v.string(),
    status: v.string(),
    updatedAt: v.string(),
    summary: v.any(),
  }).index('by_sessionId', ['sessionId']),
})
