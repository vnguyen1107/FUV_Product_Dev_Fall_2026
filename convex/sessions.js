import { internalMutationGeneric, internalQueryGeneric } from 'convex/server'
import { v } from 'convex/values'

// Internal only: the public way in is the HTTP endpoint in http.js.
export const upsert = internalMutationGeneric({
  args: { summary: v.any() },
  handler: async (ctx, { summary }) => {
    const doc = {
      sessionId: String(summary.sessionId),
      pid: String(summary.pid || ''),
      variant: String(summary.variant || ''),
      status: String(summary.status || ''),
      updatedAt: String(summary.updatedAt || new Date().toISOString()),
      summary,
    }
    const existing = await ctx.db
      .query('sessions')
      .withIndex('by_sessionId', (q) => q.eq('sessionId', doc.sessionId))
      .unique()
    if (!existing) return await ctx.db.insert('sessions', doc)
    // Keep the newest snapshot; never let a late "in_progress" overwrite a "completed" row.
    if (existing.updatedAt > doc.updatedAt) return existing._id
    if (existing.status === 'completed' && doc.status !== 'completed') return existing._id
    await ctx.db.replace(existing._id, doc)
    return existing._id
  },
})

export const all = internalQueryGeneric({
  args: {},
  handler: async (ctx) => ctx.db.query('sessions').order('desc').take(5000),
})
