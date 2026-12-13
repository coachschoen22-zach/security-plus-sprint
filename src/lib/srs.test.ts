import { describe, expect, it } from 'vitest'
import { effectiveStreak } from './streak'
import { isDue, rateCard } from './srs'

describe('spaced repetition', () => {
  it('schedules a miss for tomorrow and a first mastery for three days', () => {
    const again = rateCard(undefined, 'review', '2026-12-10')
    expect(again.status).toBe('review')
    expect(again.due).toBe('2026-12-11')
    const mastered = rateCard(undefined, 'mastered', '2026-12-10')
    expect(mastered.status).toBe('mastered')
    expect(mastered.due).toBe('2026-12-13')
    expect(mastered.intervalDays).toBe(3)
  })

  it('doubles a mastered interval and lapses a card that falls back', () => {
    const first = rateCard(undefined, 'mastered', '2026-12-10')
    const second = rateCard(first, 'mastered', '2026-12-13')
    expect(second.intervalDays).toBe(6)
    const lapsed = rateCard(second, 'review', '2026-12-19')
    expect(lapsed.status).toBe('review')
    expect(lapsed.lapses).toBe(1)
    expect(isDue(lapsed, '2026-12-19')).toBe(false)
    expect(isDue(lapsed, '2026-12-20')).toBe(true)
    expect(isDue(undefined, '2026-12-10')).toBe(true)
  })

  it('drops a streak that skipped a day and keeps yesterday alive', () => {
    expect(effectiveStreak({ count: 4, last: '2026-12-10' }, '2026-12-10')).toBe(4)
    expect(effectiveStreak({ count: 4, last: '2026-12-09' }, '2026-12-10')).toBe(4)
    expect(effectiveStreak({ count: 4, last: '2026-12-08' }, '2026-12-10')).toBe(0)
  })
})
