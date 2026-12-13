import { describe, expect, it } from 'vitest'
import { DIAGNOSTIC } from '../data/diagnostic'
import { freshProgress } from './storage'
import { buildMetrics, rankImpact } from './metrics'

describe('projected score', () => {
  it('stays empty until there is evidence and then uses domain weights', () => {
    const empty = buildMetrics(freshProgress(), '2026-12-10')
    expect(empty.score).toBeNull()
    expect(rankImpact(empty)[0]?.id).toBe(4)

    const progress = freshProgress()
    progress.diagnostic.completedAt = '2026-12-10T00:00:00.000Z'
    progress.diagnostic.draft = null
    for (const question of DIAGNOSTIC) {
      const wrong = question.choices.find((choice) => choice.id !== question.answer)!.id
      progress.diagnostic.answers[question.id] = question.domain === 1 ? question.answer : wrong
    }
    const metrics = buildMetrics(progress, '2026-12-10')
    expect(metrics.domainsCovered).toBe(5)
    expect(metrics.domains.find((domain) => domain.id === 1)?.mastery).toBe(1)
    expect(metrics.domains.find((domain) => domain.id === 2)?.mastery).toBe(0)
    const weights = [0.16, 0.24, 0.19, 0.27, 0.14]
    const ratio = weights[0]!
    expect(metrics.score).toBe(Math.round(100 + 800 * ratio))
  })

  it('lets a cleared lab move the domain it belongs to', () => {
    const progress = freshProgress()
    progress.diagnostic.completedAt = '2026-12-10T00:00:00.000Z'
    progress.diagnostic.draft = null
    for (const question of DIAGNOSTIC.filter((item) => item.domain === 1)) {
      progress.diagnostic.answers[question.id] = question.choices.find((choice) => choice.id !== question.answer)!.id
    }
    progress.pbq.controls = { best: 100, last: 100, attempts: 1 }
    const metrics = buildMetrics(progress, '2026-12-10')
    const domain = metrics.domains.find((item) => item.id === 1)!
    expect(domain.mastery).toBeCloseTo(4 / 9, 5)
    expect(domain.detail).toContain('Labs 100%')
  })
})
