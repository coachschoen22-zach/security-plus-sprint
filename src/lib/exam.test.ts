import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/questions'
import { MOCK_COUNTS, MOCK_SIZE, selectMockIds } from './exam'
import { mulberry32 } from './random'

describe('mock assembly', () => {
  it('draws 90 items in the SY0-801 weights and is stable for a seed', () => {
    const first = selectMockIds(QUESTIONS, mulberry32(801))
    const second = selectMockIds(QUESTIONS, mulberry32(801))
    expect(first).toEqual(second)
    expect(first).toHaveLength(MOCK_SIZE)
    expect(new Set(first).size).toBe(MOCK_SIZE)
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    for (const id of first) {
      const question = QUESTIONS.find((item) => item.id === id)
      expect(question).toBeTruthy()
      counts[question!.domain] += 1
    }
    expect(counts).toEqual(MOCK_COUNTS)
    const other = selectMockIds(QUESTIONS, mulberry32(701))
    expect(other).not.toEqual(first)
  })
})
