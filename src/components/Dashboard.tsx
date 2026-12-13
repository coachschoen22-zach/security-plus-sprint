import { DOMAINS, EXAM_MINUTES, EXAM_QUESTIONS, PASSING_SCORE, domainById } from '../data/domains'
import { go } from '../lib/router'
import { allUnmeasured, rankImpact } from '../lib/metrics'
import { effectiveStreak } from '../lib/streak'
import { useProgress } from '../state/progress'
import { Button, Card, MasteryBar, ScaleTrack } from './ui'

export function Dashboard() {
  const { progress, metrics, today } = useProgress()
  const streak = effectiveStreak(progress.streak, today)
  const streakAlive = progress.streak.last === today
  const unmeasured = allUnmeasured(metrics)
  const ranked = rankImpact(metrics)
  const accuracy = metrics.practiceAnswered ? Math.round((metrics.practiceCorrect / metrics.practiceAnswered) * 100) : null
  const continueHref = progress.inProgressMock
    ? '#/mock'
    : progress.diagnostic.completedAt
      ? metrics.cardsDue > 0
        ? '#/flashcards?queue=due'
        : '#/plan'
      : '#/diagnostic'
  const continueLabel = progress.inProgressMock
    ? 'Resume the mock'
    : progress.diagnostic.completedAt
      ? metrics.cardsDue > 0
        ? 'Review due cards'
        : 'Continue the sprint'
      : 'Start the diagnostic'

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          A short path to a passing score for an experienced operator. Networking and operating-system basics are treated as a skim. The hours go to PKI, AI security risks, governance, and the performance-based labs.
        </p>
      </div>

      <Card className="border-accent/30 p-4">
        <p className="text-sm font-medium">SY0-801 (V8) is the current exam</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          CompTIA launched Security+ SY0-801 in November 2026. SY0-701 (V7) remains available through June 11, 2027. This sprint is built for SY0-801: up to {EXAM_QUESTIONS} questions, {EXAM_MINUTES} minutes, passing score {PASSING_SCORE} on a 100–900 scale.
        </p>
      </Card>

      <Card className="p-5">
        <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-end">
          <div>
            <p className="text-xs uppercase tracking-wide text-faint">Projected score</p>
            <p className="font-mono text-6xl font-medium tabular-nums leading-none">{metrics.score ?? '—'}</p>
            <p className="mt-2 text-sm text-muted">
              {metrics.score == null
                ? 'No baseline yet.'
                : metrics.score >= PASSING_SCORE
                  ? `${metrics.score - PASSING_SCORE} points above 750.`
                  : `${PASSING_SCORE - metrics.score} points short of 750.`}
            </p>
          </div>
          <div>
            <ScaleTrack score={metrics.score} />
            <p className="text-xs leading-relaxed text-faint">
              {metrics.score == null
                ? 'The projection appears after the diagnostic. It uses the official domain weights.'
                : `Based on ${metrics.domainsCovered} of 5 domains${metrics.totalSamples < 40 ? '. Evidence is still thin, so the number will move.' : '.'}`}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <Button onClick={() => go(continueHref)}>{continueLabel}</Button>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-semibold">Domain readiness</h2>
        <p className="mt-1 text-xs text-faint">Bar length is your evidence so far. The percent on the right is the exam weight.</p>
        <ul className="mt-4 space-y-4">
          {metrics.domains.map((metric) => {
            const domain = domainById(metric.id)
            return (
              <li key={metric.id}>
                <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                  <span>
                    <span className="font-mono text-xs text-faint">{domain.code}</span> {domain.title}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-muted">
                    {metric.mastery == null ? '—' : `${Math.round(metric.mastery * 100)}%`} · {domain.weightLabel}
                  </span>
                </div>
                <MasteryBar value={metric.mastery} />
                <p className="mt-1 text-xs text-faint">{metric.detail}</p>
              </li>
            )
          })}
        </ul>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Study streak" value={streak === 0 ? '0' : `${streak}d`} detail={streakAlive ? 'Active today' : streak > 0 ? 'Study today to extend it' : 'No activity yet'} />
        <Stat label="Practice accuracy" value={accuracy == null ? '—' : `${accuracy}%`} detail={metrics.practiceAnswered ? `${metrics.practiceCorrect}/${metrics.practiceAnswered} answered` : 'No practice items yet'} />
        <Stat label="Cards due" value={String(metrics.cardsDue)} detail={`${metrics.cardsMastered} mastered of the deck`} />
        <Stat label="Best mock" value={metrics.bestMock == null ? '—' : String(metrics.bestMock)} detail={`${metrics.labsCleared}/5 labs at 80% or better`} />
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-semibold">What to study next</h2>
        {unmeasured ? (
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Take the 25-question diagnostic before you pick a domain. It places five items in each domain and gives the projection a starting point. Expect about twenty minutes.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {ranked.slice(0, 2).map((row) => {
              const domain = DOMAINS.find((item) => item.id === row.id)!
              const readiness = row.mastery == null ? 'no evidence yet' : `${Math.round(row.mastery * 100)}% ready`
              return (
                <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>
                    <span className="font-medium">{domain.code} {domain.short}</span>
                    <span className="text-muted"> · {domain.weightLabel} of the exam · {readiness}</span>
                  </span>
                  <Button variant="ghost" onClick={() => go(`#/guides?domain=${domain.id}`)}>
                    Open guide
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
        <p className="mt-3 text-xs leading-relaxed text-faint">
          Scaled score = 100 + 800 × weighted accuracy. Weights are 16, 24, 19, 27, and 14. A domain’s accuracy pools the submitted diagnostic, practice and mock items, and any lab in that domain (labs count as four items at your best percent). Domains with no evidence are left out, and the label says how many domains are included. 750 is 81.25%. On a 90-item mock, 74 correct scales to 758 and 73 scales to 749.
        </p>
      </Card>
    </div>
  )
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-faint">{label}</p>
      <p className="mt-1 font-mono text-2xl tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted">{detail}</p>
    </Card>
  )
}
