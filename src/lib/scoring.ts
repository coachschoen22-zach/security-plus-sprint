import { PASSING_SCORE, SCALE_MAX, SCALE_MIN } from '../data/domains'
import type { ChoiceId, DomainId, Question } from '../types'

export function scaledScore(correct: number, total: number): number {
  if (total <= 0) return SCALE_MIN
  return Math.round((SCALE_MIN * total + (SCALE_MAX - SCALE_MIN) * correct) / total)
}

export function scaledFromRatio(ratio: number): number {
  const clamped = Math.min(1, Math.max(0, ratio))
  return Math.round(SCALE_MIN + (SCALE_MAX - SCALE_MIN) * clamped)
}

export function pointsFromPass(score: number): number {
  return score - PASSING_SCORE
}

export interface AnswerTally {
  correct: number
  total: number
  byDomain: Record<DomainId, { correct: number; total: number }>
}

export function emptyDomainTally(): Record<DomainId, { correct: number; total: number }> {
  return {
    1: { correct: 0, total: 0 },
    2: { correct: 0, total: 0 },
    3: { correct: 0, total: 0 },
    4: { correct: 0, total: 0 },
    5: { correct: 0, total: 0 },
  }
}

export function tallyAnswers(
  questions: Question[],
  answers: Record<string, ChoiceId | null | undefined>,
): AnswerTally {
  const byDomain = emptyDomainTally()
  let correct = 0
  for (const question of questions) {
    const selected = answers[question.id]
    const ok = selected === question.answer
    if (ok) correct += 1
    const bucket = byDomain[question.domain]
    bucket.total += 1
    if (ok) bucket.correct += 1
  }
  return { correct, total: questions.length, byDomain }
}
