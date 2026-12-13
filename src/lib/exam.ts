import type { DomainId, Question } from '../types'
import { shuffle } from './random'

export const MOCK_COUNTS: Record<DomainId, number> = {
  1: 14,
  2: 22,
  3: 17,
  4: 24,
  5: 13,
}

export const MOCK_SIZE = 90

export function selectMockIds(questions: readonly Question[], rng: () => number): string[] {
  const picked: string[] = []
  const domains: DomainId[] = [1, 2, 3, 4, 5]
  for (const domain of domains) {
    const pool = questions.filter((q) => q.domain === domain)
    const need = MOCK_COUNTS[domain]
    if (pool.length < need) {
      throw new Error(`Domain ${domain} has ${pool.length} questions; mock needs ${need}.`)
    }
    picked.push(...shuffle(pool, rng).slice(0, need).map((q) => q.id))
  }
  if (picked.length !== MOCK_SIZE) {
    throw new Error(`Mock assembled ${picked.length} items.`)
  }
  return shuffle(picked, rng)
}
