import { DIAGNOSTIC } from '../data/diagnostic'
import { DOMAINS } from '../data/domains'
import { FLASHCARDS } from '../data/flashcards'
import { PBQ_LABS } from '../data/pbqContent'
import { QUESTIONS } from '../data/questions'
import type { DomainId, Progress } from '../types'
import { todayISO } from './dates'
import { scaledFromRatio } from './scoring'
import { isDue } from './srs'

export const LAB_WEIGHT = 4
const CLEARED = 80

export interface DomainMetric {
  id: DomainId
  mastery: number | null
  detail: string
  samples: number
}

export interface Metrics {
  score: number | null
  domainsCovered: number
  totalSamples: number
  domains: DomainMetric[]
  practiceAnswered: number
  practiceCorrect: number
  cardsMastered: number
  cardsDue: number
  bestMock: number | null
  labsCleared: number
  labsAttempted: number
}

export function buildMetrics(progress: Progress, today = todayISO()): Metrics {
  let practiceAnswered = 0
  let practiceCorrect = 0
  const domains: DomainMetric[] = DOMAINS.map((domain) => {
    let correct = 0
    let samples = 0
    const parts: string[] = []

    if (progress.diagnostic.completedAt) {
      const items = DIAGNOSTIC.filter((q) => q.domain === domain.id)
      const right = items.filter((q) => progress.diagnostic.answers[q.id] === q.answer).length
      correct += right
      samples += items.length
      parts.push(`Diagnostic ${right}/${items.length}`)
    }

    const practice = QUESTIONS.filter((q) => q.domain === domain.id && progress.bank[q.id])
    if (practice.length) {
      const right = practice.filter((q) => progress.bank[q.id]?.correct).length
      correct += right
      samples += practice.length
      practiceAnswered += practice.length
      practiceCorrect += right
      parts.push(`Practice ${right}/${practice.length}`)
    }

    const labs = PBQ_LABS.filter((lab) => lab.domain === domain.id && progress.pbq[lab.id] && progress.pbq[lab.id]!.attempts > 0)
    if (labs.length) {
      const avg = labs.reduce((sum, lab) => sum + (progress.pbq[lab.id]?.best ?? 0), 0) / labs.length
      correct += (avg / 100) * LAB_WEIGHT
      samples += LAB_WEIGHT
      parts.push(`Labs ${Math.round(avg)}%`)
    }

    return {
      id: domain.id,
      mastery: samples > 0 ? correct / samples : null,
      detail: parts.length ? parts.join(' · ') : 'No evidence yet',
      samples,
    }
  })

  const covered = domains.filter((d) => d.mastery != null)
  let score: number | null = null
  if (covered.length) {
    let weight = 0
    let acc = 0
    for (const metric of covered) {
      const w = DOMAINS.find((d) => d.id === metric.id)!.weight
      weight += w
      acc += w * (metric.mastery ?? 0)
    }
    score = scaledFromRatio(acc / weight)
  }

  let cardsMastered = 0
  let cardsDue = 0
  for (const card of FLASHCARDS) {
    const state = progress.cards[card.id]
    if (state?.status === 'mastered') cardsMastered += 1
    if (isDue(state, today)) cardsDue += 1
  }

  const attempted = Object.values(progress.pbq).filter((lab) => lab.attempts > 0)
  return {
    score,
    domainsCovered: covered.length,
    totalSamples: domains.reduce((sum, d) => sum + d.samples, 0),
    domains,
    practiceAnswered,
    practiceCorrect,
    cardsMastered,
    cardsDue,
    bestMock: progress.mocks.length ? Math.max(...progress.mocks.map((m) => m.score)) : null,
    labsCleared: attempted.filter((lab) => lab.best >= CLEARED).length,
    labsAttempted: attempted.length,
  }
}

export interface ImpactRow {
  id: DomainId
  impact: number
  mastery: number | null
}

export function rankImpact(metrics: Metrics): ImpactRow[] {
  return metrics.domains
    .map((metric) => {
      const weight = DOMAINS.find((d) => d.id === metric.id)!.weight
      return {
        id: metric.id,
        mastery: metric.mastery,
        impact: weight * (1 - (metric.mastery ?? 0)),
      }
    })
    .sort((a, b) => b.impact - a.impact || a.id - b.id)
}

export function allUnmeasured(metrics: Metrics): boolean {
  return metrics.domains.every((d) => d.mastery == null)
}
