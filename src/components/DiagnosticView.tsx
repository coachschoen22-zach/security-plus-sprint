import { useMemo, useState } from 'react'
import { DIAGNOSTIC } from '../data/diagnostic'
import { domainById, PASSING_SCORE } from '../data/domains'
import { scaledScore, tallyAnswers } from '../lib/scoring'
import { rankImpact } from '../lib/metrics'
import { useProgress } from '../state/progress'
import { QuestionCard } from './QuestionCard'
import { Button, Card, MasteryBar } from './ui'
import { go } from '../lib/router'

export function DiagnosticView() {
  const { progress, setDiagnosticChoice, submitDiagnostic, retakeDiagnostic } = useProgress()
  const inProgress = progress.diagnostic.draft !== null
  const draft = progress.diagnostic.draft ?? {}
  const firstOpen = Math.max(0, DIAGNOSTIC.findIndex((q) => !draft[q.id]))
  const [index, setIndex] = useState(firstOpen === -1 ? 0 : firstOpen)
  const [confirm, setConfirm] = useState(false)
  const question = DIAGNOSTIC[index]!
  const answered = DIAGNOSTIC.filter((q) => draft[q.id]).length

  const result = useMemo(() => {
    if (!progress.diagnostic.completedAt) return null
    return tallyAnswers(DIAGNOSTIC, progress.diagnostic.answers)
  }, [progress.diagnostic.answers, progress.diagnostic.completedAt])

  if (!inProgress && result) {
    const score = scaledScore(result.correct, result.total)
    const fakeMetrics = {
      score,
      domainsCovered: 5,
      totalSamples: 25,
      practiceAnswered: 0,
      practiceCorrect: 0,
      cardsMastered: 0,
      cardsDue: 0,
      bestMock: null,
      labsCleared: 0,
      labsAttempted: 0,
      domains: ([1, 2, 3, 4, 5] as const).map((id) => ({
        id,
        mastery: result.byDomain[id].total ? result.byDomain[id].correct / result.byDomain[id].total : 0,
        detail: '',
        samples: result.byDomain[id].total,
      })),
    }
    const ranked = rankImpact(fakeMetrics)
    const missed = DIAGNOSTIC.filter((q) => progress.diagnostic.answers[q.id] !== q.answer)
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Diagnostic baseline</h1>
          <p className="mt-1 text-sm text-muted">25 items, five in each domain. This is a starting line, not a full 90-question exam.</p>
        </div>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-faint">Baseline scaled score</p>
          <p className="font-mono text-5xl tabular-nums">{score}</p>
          <p className="mt-1 text-sm text-muted">
            {result.correct}/{result.total} correct. {score >= PASSING_SCORE ? `${score - PASSING_SCORE} above 750.` : `${PASSING_SCORE - score} short of 750.`} Treat movement from practice as the real signal.
          </p>
        </Card>
        <Card className="p-5">
          <h2 className="text-sm font-semibold">Study these first</h2>
          <ul className="mt-3 space-y-3">
            {ranked.map((row) => {
              const domain = domainById(row.id)
              const bucket = result.byDomain[row.id]
              return (
                <li key={row.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{domain.code} {domain.title}</span>
                    <span className="font-mono text-xs text-muted">{bucket.correct}/{bucket.total} · weight {domain.weightLabel}</span>
                  </div>
                  <MasteryBar value={bucket.total ? bucket.correct / bucket.total : 0} />
                </li>
              )
            })}
          </ul>
          <div className="mt-4">
            <Button onClick={() => go(`#/guides?domain=${ranked[0]?.id ?? 2}`)}>Open the highest-impact guide</Button>
          </div>
        </Card>
        {missed.length > 0 && (
          <Card className="p-5">
            <h2 className="text-sm font-semibold">Missed items</h2>
            <div className="mt-4 space-y-6">
              {missed.map((item) => (
                <QuestionCard
                  key={item.id}
                  question={item}
                  index={DIAGNOSTIC.indexOf(item)}
                  total={DIAGNOSTIC.length}
                  selected={progress.diagnostic.answers[item.id] ?? null}
                  revealed
                  showTopic
                  onSelect={() => {}}
                />
              ))}
            </div>
          </Card>
        )}
        {confirm ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" onClick={() => { retakeDiagnostic(); setConfirm(false); setIndex(0) }}>
              Replace the baseline
            </Button>
            <Button variant="ghost" onClick={() => setConfirm(false)}>Keep this baseline</Button>
          </div>
        ) : (
          <Button variant="ghost" onClick={() => setConfirm(true)}>Retake the diagnostic</Button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Diagnostic baseline</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Twenty-five original items, five in each domain. Answer all of them. The result ranks domains by exam weight times how many you missed, so the next study block is the one that moves the score.
        </p>
      </div>
      <Card className="p-5">
        <QuestionCard
          question={question}
          index={index}
          total={DIAGNOSTIC.length}
          selected={draft[question.id] ?? null}
          revealed={false}
          showTopic={false}
          onSelect={(choice) => setDiagnosticChoice(question.id, choice)}
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-faint">{answered}/25 answered</p>
          <div className="flex gap-2">
            <Button variant="ghost" disabled={index === 0} onClick={() => setIndex((n) => Math.max(0, n - 1))}>
              Previous
            </Button>
            {index < DIAGNOSTIC.length - 1 ? (
              <Button onClick={() => setIndex((n) => Math.min(DIAGNOSTIC.length - 1, n + 1))}>Next</Button>
            ) : (
              <Button
                disabled={answered < DIAGNOSTIC.length}
                onClick={() => {
                  submitDiagnostic()
                }}
              >
                Submit baseline
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
