import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { DIAGNOSTIC } from '../data/diagnostic'
import { questionById, QUESTIONS } from '../data/questions'
import { selectMockIds } from '../lib/exam'
import { buildMetrics, type Metrics } from '../lib/metrics'
import { mulberry32 } from '../lib/random'
import { scaledScore, tallyAnswers } from '../lib/scoring'
import { rateCard } from '../lib/srs'
import { freshProgress, loadProgress, saveProgress } from '../lib/storage'
import { touchStreak } from '../lib/streak'
import { todayISO } from '../lib/dates'
import type { ChoiceId, PlanId, Progress } from '../types'

interface ProgressApi {
  progress: Progress
  metrics: Metrics
  today: string
  markActive: () => void
  setPlan: (plan: PlanId) => void
  toggleMilestone: (id: string) => void
  setDiagnosticChoice: (id: string, choice: ChoiceId) => void
  submitDiagnostic: () => boolean
  retakeDiagnostic: () => void
  answerBank: (id: string, choice: ChoiceId) => void
  toggleFlag: (id: string) => void
  rate: (cardId: string, rating: 'review' | 'mastered') => void
  startMock: () => void
  answerMock: (id: string, choice: ChoiceId) => void
  toggleMockFlag: (id: string) => void
  submitMock: (timedOut?: boolean) => void
  abandonMock: () => void
  recordLab: (id: string, score: number) => void
  replaceProgress: (next: Progress) => void
  resetProgress: () => void
}

const ProgressContext = createContext<ProgressApi | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const skipSave = useRef(true)

  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false
      return
    }
    saveProgress(progress)
  }, [progress])

  const update = useCallback((recipe: (current: Progress) => Progress) => {
    setProgress((prev) => {
      const base = touchStreak(prev)
      const next = recipe(base)
      return { ...next, updatedAt: new Date().toISOString() }
    })
  }, [])

  const today = todayISO()
  const metrics = useMemo(() => buildMetrics(progress, today), [progress, today])

  const api = useMemo<ProgressApi>(() => {
    return {
      progress,
      metrics,
      today,
      markActive: () => setProgress((prev) => touchStreak(prev)),
      setPlan: (plan) => update((prev) => ({ ...prev, activePlan: plan })),
      toggleMilestone: (id) =>
        update((prev) => ({
          ...prev,
          milestones: { ...prev.milestones, [id]: !prev.milestones[id] },
        })),
      setDiagnosticChoice: (id, choice) =>
        update((prev) => {
          if (!prev.diagnostic.draft) return prev
          return {
            ...prev,
            diagnostic: { ...prev.diagnostic, draft: { ...prev.diagnostic.draft, [id]: choice } },
          }
        }),
      submitDiagnostic: () => {
        let ok = false
        update((prev) => {
          const draft = prev.diagnostic.draft
          if (!draft || DIAGNOSTIC.some((q) => !draft[q.id])) return prev
          ok = true
          return {
            ...prev,
            diagnostic: { answers: { ...draft }, completedAt: new Date().toISOString(), draft: null },
          }
        })
        return ok
      },
      retakeDiagnostic: () => update((prev) => ({ ...prev, diagnostic: { ...prev.diagnostic, draft: {} } })),
      answerBank: (id, choice) =>
        update((prev) => {
          const question = questionById(id)
          if (!question) return prev
          return {
            ...prev,
            bank: {
              ...prev.bank,
              [id]: {
                selected: choice,
                correct: choice === question.answer,
                flagged: prev.flags[id] ?? prev.bank[id]?.flagged ?? false,
                answeredAt: new Date().toISOString(),
              },
            },
          }
        }),
      toggleFlag: (id) =>
        update((prev) => {
          const next = !prev.flags[id]
          const flags = { ...prev.flags, [id]: next }
          if (!next) delete flags[id]
          const existing = prev.bank[id]
          return {
            ...prev,
            flags,
            bank: existing ? { ...prev.bank, [id]: { ...existing, flagged: next } } : prev.bank,
          }
        }),
      rate: (cardId, rating) =>
        update((prev) => ({
          ...prev,
          cards: { ...prev.cards, [cardId]: rateCard(prev.cards[cardId], rating, todayISO()) },
        })),
      startMock: () =>
        update((prev) => {
          if (prev.inProgressMock) return prev
          const rng = mulberry32(Math.floor(Math.random() * 0x7fffffff))
          return {
            ...prev,
            inProgressMock: {
              id: `mock-${Date.now()}`,
              startedAt: Date.now(),
              questionIds: selectMockIds(QUESTIONS, rng),
              answers: {},
              flagged: [],
            },
          }
        }),
      answerMock: (id, choice) =>
        update((prev) => {
          if (!prev.inProgressMock) return prev
          return {
            ...prev,
            inProgressMock: {
              ...prev.inProgressMock,
              answers: { ...prev.inProgressMock.answers, [id]: choice },
            },
          }
        }),
      toggleMockFlag: (id) =>
        update((prev) => {
          if (!prev.inProgressMock) return prev
          const has = prev.inProgressMock.flagged.includes(id)
          return {
            ...prev,
            inProgressMock: {
              ...prev.inProgressMock,
              flagged: has
                ? prev.inProgressMock.flagged.filter((item) => item !== id)
                : [...prev.inProgressMock.flagged, id],
            },
          }
        }),
      submitMock: (timedOut = false) =>
        update((prev) => {
          const mock = prev.inProgressMock
          if (!mock) return prev
          const questions = mock.questionIds
            .map((id) => questionById(id))
            .filter((q): q is NonNullable<typeof q> => Boolean(q))
          const tally = tallyAnswers(questions, mock.answers)
          const flagged = new Set(mock.flagged)
          const bank = { ...prev.bank }
          const flags = { ...prev.flags }
          const answeredAt = new Date().toISOString()
          for (const question of questions) {
            const selected = mock.answers[question.id]
            if (flagged.has(question.id)) flags[question.id] = true
            if (!selected) continue
            bank[question.id] = {
              selected,
              correct: selected === question.answer,
              flagged: Boolean(flags[question.id]),
              answeredAt,
            }
          }
          return {
            ...prev,
            bank,
            flags,
            mocks: [
              ...prev.mocks,
              {
                id: mock.id,
                startedAt: mock.startedAt,
                submittedAt: Date.now(),
                timedOut,
                score: scaledScore(tally.correct, tally.total),
                correct: tally.correct,
                total: tally.total,
                domain: tally.byDomain,
                questions: questions.map((question) => ({
                  id: question.id,
                  selected: mock.answers[question.id] ?? null,
                  correct: mock.answers[question.id] === question.answer,
                  flagged: flagged.has(question.id),
                })),
              },
            ].slice(-8),
            inProgressMock: null,
          }
        }),
      abandonMock: () => update((prev) => ({ ...prev, inProgressMock: null })),
      recordLab: (id, score) =>
        update((prev) => {
          const prior = prev.pbq[id]
          const bounded = Math.max(0, Math.min(100, Math.round(score)))
          return {
            ...prev,
            pbq: {
              ...prev.pbq,
              [id]: {
                best: Math.max(prior?.best ?? 0, bounded),
                last: bounded,
                attempts: (prior?.attempts ?? 0) + 1,
              },
            },
          }
        }),
      replaceProgress: (next) => setProgress({ ...next, updatedAt: new Date().toISOString() }),
      resetProgress: () => setProgress(freshProgress()),
    }
  }, [metrics, progress, today, update])

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>
}

export function useProgress(): ProgressApi {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}
