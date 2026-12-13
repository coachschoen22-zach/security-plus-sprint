import { describe, expect, it } from 'vitest'
import { freshProgress } from './storage'
import { exportBundle, fromCompactCode, normalizeProgress, parseImportText, toCompactCode } from './storage'

describe('progress sync', () => {
  it('rejects a corrupt payload and accepts a wrapped export', () => {
    expect(normalizeProgress(null)).toBeNull()
    expect(normalizeProgress({ version: 2 })).toBeNull()
    const progress = freshProgress(new Date('2026-12-10T12:00:00Z'))
    progress.streak = { count: 3, last: '2026-12-10' }
    progress.flags = { 'q1-01': true }
    const parsed = normalizeProgress(exportBundle(progress).progress)
    expect(parsed?.streak.count).toBe(3)
    expect(parsed?.flags['q1-01']).toBe(true)
    expect(parsed?.version).toBe(1)
  })

  it('round-trips a compact code and a JSON paste', async () => {
    const progress = freshProgress()
    progress.activePlan = '30'
    progress.milestones['p30-d01-t1'] = true
    const code = await toCompactCode(progress)
    expect(code.startsWith('SPZ1.')).toBe(true)
    const restored = await fromCompactCode(code)
    expect(restored?.activePlan).toBe('30')
    expect(restored?.milestones['p30-d01-t1']).toBe(true)
    const fromJson = await parseImportText(JSON.stringify(exportBundle(progress)))
    expect(fromJson?.activePlan).toBe('30')
    expect(await parseImportText('not progress')).toBeNull()
  })
})
