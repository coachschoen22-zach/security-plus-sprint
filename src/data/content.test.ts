import { describe, expect, it } from 'vitest'
import { ACRONYMS } from './acronyms'
import { CRYPTO_ROWS } from './crypto'
import { DIAGNOSTIC } from './diagnostic'
import { DOMAINS } from './domains'
import { FLASHCARDS } from './flashcards'
import { GUIDES } from './guides'
import { PBQ_LABS } from './pbqContent'
import { PORTS } from './ports'
import { QUESTIONS } from './questions'
import { PLAN_14, PLAN_30 } from './schedule'
import { MOCK_COUNTS } from '../lib/exam'
import type { ChoiceId, DomainId } from '../types'

const CHOICES: ChoiceId[] = ['A', 'B', 'C', 'D']

describe('exam content', () => {
  it('covers the five domains at the weights the mock needs', () => {
    expect(DOMAINS.reduce((sum, domain) => sum + domain.weight, 0)).toBeCloseTo(1, 5)
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(100)
    expect(DIAGNOSTIC).toHaveLength(25)
    expect(FLASHCARDS.length).toBeGreaterThanOrEqual(80)
    expect(ACRONYMS.length).toBeGreaterThanOrEqual(100)
    expect(PBQ_LABS).toHaveLength(5)
    expect(GUIDES).toHaveLength(5)
    expect(PLAN_14).toHaveLength(14)
    expect(PLAN_30).toHaveLength(30)
    expect(PORTS.length).toBeGreaterThanOrEqual(30)
    expect(CRYPTO_ROWS.length).toBeGreaterThanOrEqual(20)
    for (const domain of [1, 2, 3, 4, 5] as DomainId[]) {
      expect(QUESTIONS.filter((question) => question.domain === domain).length).toBeGreaterThanOrEqual(MOCK_COUNTS[domain])
      expect(DIAGNOSTIC.filter((question) => question.domain === domain)).toHaveLength(5)
      expect(GUIDES.some((guide) => guide.domain === domain)).toBe(true)
    }
  })

  it('gives every item a real explanation and a varied answer key', () => {
    const counts: Record<ChoiceId, number> = { A: 0, B: 0, C: 0, D: 0 }
    const ids = new Set<string>()
    for (const question of [...QUESTIONS, ...DIAGNOSTIC]) {
      expect(ids.has(question.id)).toBe(false)
      ids.add(question.id)
      expect(question.stem.length).toBeGreaterThan(80)
      expect(question.choices.map((choice) => choice.id).join('')).toBe('ABCD')
      counts[question.answer] += 1
      for (const choice of CHOICES) {
        expect(question.why[choice].length).toBeGreaterThan(40)
      }
    }
    for (const choice of CHOICES) expect(counts[choice]).toBeGreaterThanOrEqual(10)
    expect(new Set(ACRONYMS.map((item) => item.id)).size).toBe(ACRONYMS.length)
    expect(new Set(FLASHCARDS.map((card) => card.id)).size).toBe(FLASHCARDS.length)
    expect(new Set([...PLAN_14, ...PLAN_30].flatMap((day) => day.tasks.map((task) => task.id))).size).toBe(
      [...PLAN_14, ...PLAN_30].flatMap((day) => day.tasks).length,
    )
  })
})
