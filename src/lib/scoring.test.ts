import { describe, expect, it } from 'vitest'
import { PASSING_SCORE } from '../data/domains'
import { pointsFromPass, scaledFromRatio, scaledScore } from './scoring'

describe('scaled score', () => {
  it('maps an empty exam to the floor and a perfect exam to 900', () => {
    expect(scaledScore(0, 0)).toBe(100)
    expect(scaledScore(0, 90)).toBe(100)
    expect(scaledScore(90, 90)).toBe(900)
  })

  it('places 750 at 81.25 percent', () => {
    expect(scaledFromRatio(0.8125)).toBe(PASSING_SCORE)
    expect(scaledScore(65, 80)).toBe(750)
  })

  it('scores a 90-question mock on the published boundary', () => {
    expect(scaledScore(73, 90)).toBe(749)
    expect(scaledScore(74, 90)).toBe(758)
    expect(pointsFromPass(758)).toBe(8)
    expect(pointsFromPass(749)).toBe(-1)
  })
})
