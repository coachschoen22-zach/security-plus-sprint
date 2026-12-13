import { useEffect, useRef, useState } from 'react'
import { domainById, EXAM_MINUTES, EXAM_QUESTIONS, PASSING_SCORE } from '../data/domains'
import { questionById } from '../data/questions'
import { formatDuration } from '../lib/dates'
import { cn } from '../lib/cn'
import type { MockSummary } from '../types'
import { useProgress } from '../state/progress'
import { QuestionCard } from './QuestionCard'
import { Button, Card, MasteryBar } from './ui'

const DURATION_MS = EXAM_MINUTES * 60 * 1000

export function MockView() {
  const { progress, startMock, answerMock, toggleMockFlag, submitMock, abandonMock } = useProgress()
  const mock = progress.inProgressMock
  const [now, setNow] = useState(() => Date.now())
  const [index, setIndex] = useState(0)
  const [confirm, setConfirm] = useState(false)
  const [review, setReview] = useState<MockSummary | null>(null)
  const [reviewIndex, setReviewIndex] = useState(0)
  const auto = useRef(false)

  useEffect(() => {
    if (!mock) return
    auto.current = false
    setNow(Date.now())
    const timer = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [mock?.id])

  const remainMs = mock ? Math.min(DURATION_MS, Math.max(0, mock.startedAt + DURATION_MS - now)) : 0

  useEffect(() => {
    if (!mock || remainMs > 0 || auto.current) return
    auto.current = true
    submitMock(true)
  }, [mock, remainMs, submitMock])

  useEffect(() => {
    if (!mock) return
    const onLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onLeave)
    return () => window.removeEventListener('beforeunload', onLeave)
  }, [mock])

  if (mock) {
    const question = questionById(mock.questionIds[index] ?? '')
    const answered = Object.keys(mock.answers).length
    const unanswered = mock.questionIds.length - answered
    const low = remainMs < 2 * 60 * 1000
    const warn = remainMs < 10 * 60 * 1000
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Mock exam</h1>
            <p className="text-xs text-faint">{answered} answered · {mock.flagged.length} flagged · unanswered count as incorrect</p>
          </div>
          <p className={cn('font-mono text-2xl tabular-nums', low ? 'text-fail' : warn ? 'text-warn' : 'text-ink')} aria-live="polite">
            {formatDuration(Math.ceil(remainMs / 1000))}
          </p>
        </div>
        <div className="grid grid-cols-8 gap-1 sm:grid-cols-10" aria-label="Question navigator">
          {mock.questionIds.map((id, i) => {
            const flagged = mock.flagged.includes(id)
            const done = Boolean(mock.answers[id])
            return (
              <button
                key={id}
                aria-label={`Question ${i + 1}${done ? ', answered' : ''}${flagged ? ', flagged' : ''}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => setIndex(i)}
                className={cn(
                  'h-8 rounded border text-xs font-mono',
                  i === index && 'border-accent bg-soft',
                  i !== index && done && 'border-line bg-soft',
                  i !== index && !done && 'border-line',
                  flagged && 'border-warn',
                )}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
        {question && (
          <Card className="p-5">
            <QuestionCard
              question={question}
              index={index}
              total={mock.questionIds.length}
              selected={mock.answers[question.id] ?? null}
              revealed={false}
              flagged={mock.flagged.includes(question.id)}
              showTopic={false}
              onToggleFlag={() => toggleMockFlag(question.id)}
              onSelect={(choice) => answerMock(question.id, choice)}
            />
            <div className="mt-4 flex flex-wrap justify-between gap-2">
              <Button variant="ghost" disabled={index === 0} onClick={() => setIndex((n) => Math.max(0, n - 1))}>Previous</Button>
              <div className="flex gap-2">
                {index < mock.questionIds.length - 1 && (
                  <Button variant="ghost" onClick={() => setIndex((n) => n + 1)}>Next</Button>
                )}
                <Button onClick={() => setConfirm(true)}>Submit exam</Button>
              </div>
            </div>
          </Card>
        )}
        {confirm && (
          <Card className="p-4">
            <p className="text-sm">
              {unanswered > 0
                ? `${unanswered} questions are unanswered and will be scored incorrect.`
                : 'All questions have an answer.'}{' '}
              Submit now?
            </p>
            <div className="mt-3 flex gap-2">
              <Button onClick={() => { setConfirm(false); submitMock(false) }}>Submit</Button>
              <Button variant="ghost" onClick={() => setConfirm(false)}>Keep working</Button>
            </div>
          </Card>
        )}
        <button className="text-xs text-faint underline" onClick={() => { if (window.confirm('Leave the mock? Answers in progress will be discarded.')) abandonMock() }}>
          Abandon this attempt
        </button>
      </div>
    )
  }

  if (review) {
    const question = questionById(review.questions[reviewIndex]?.id ?? '')
    const row = review.questions[reviewIndex]
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Review mock</h1>
          <button className="text-sm text-muted underline" onClick={() => setReview(null)}>Back</button>
        </div>
        <Report summary={review} />
        {question && row && (
          <Card className="p-5">
            <QuestionCard
              question={question}
              index={reviewIndex}
              total={review.questions.length}
              selected={row.selected}
              revealed
              flagged={row.flagged}
              showTopic
              onSelect={() => {}}
            />
            <div className="mt-4 flex justify-between">
              <Button variant="ghost" disabled={reviewIndex === 0} onClick={() => setReviewIndex((n) => n - 1)}>Previous</Button>
              <Button variant="ghost" disabled={reviewIndex >= review.questions.length - 1} onClick={() => setReviewIndex((n) => n + 1)}>Next</Button>
            </div>
          </Card>
        )}
      </div>
    )
  }

  const latest = progress.mocks[progress.mocks.length - 1]
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Mock exam</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          {EXAM_QUESTIONS} questions, {EXAM_MINUTES} minutes, no pause. The draw follows the SY0-801 weights: 14, 22, 17, 24, and 13 items. Explanations stay hidden until you submit. Unanswered items are incorrect. The scaled score uses 100 + 800 × correct / total. 750 is the pass line.
        </p>
      </div>
      <Card className="p-5">
        <Button onClick={() => { setIndex(0); startMock() }}>Start a timed mock</Button>
        <p className="mt-3 text-xs leading-relaxed text-faint">
          On 90 items, 74 correct scales to 758 and 73 correct scales to 749. A passing practice score is not a guarantee of the official result.
        </p>
      </Card>
      {latest && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold">Latest result</h2>
          <Report summary={latest} />
          <Button variant="ghost" onClick={() => { setReview(latest); setReviewIndex(0) }}>Review explanations</Button>
        </div>
      )}
      {progress.mocks.length > 1 && (
        <ul className="space-y-2 text-sm">
          {progress.mocks.slice(0, -1).reverse().map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 rounded-md border border-line px-3 py-2">
              <span className="font-mono tabular-nums">{item.score}</span>
              <span className="text-muted">{item.correct}/{item.total}{item.timedOut ? ' · time expired' : ''}</span>
              <button className="text-muted underline" onClick={() => { setReview(item); setReviewIndex(0) }}>Review</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Report({ summary }: { summary: MockSummary }) {
  const passed = summary.score >= PASSING_SCORE
  return (
    <Card className="p-5">
      <p className="text-xs uppercase tracking-wide text-faint">Scaled score</p>
      <p className={cn('font-mono text-5xl tabular-nums', passed ? 'text-pass' : 'text-fail')}>{summary.score}</p>
      <p className="mt-1 text-sm text-muted">
        {summary.correct}/{summary.total} correct · {passed ? 'At or above 750.' : `${PASSING_SCORE - summary.score} short of 750.`}
        {summary.timedOut ? ' Time expired.' : ''} Time used {formatDuration(Math.max(0, Math.round((summary.submittedAt - summary.startedAt) / 1000)))}.
      </p>
      <ul className="mt-4 space-y-3">
        {([1, 2, 3, 4, 5] as const).map((id) => {
          const domain = domainById(id)
          const bucket = summary.domain[id]
          return (
            <li key={id}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{domain.code} {domain.short}</span>
                <span className="font-mono text-xs text-muted">{bucket.correct}/{bucket.total}</span>
              </div>
              <MasteryBar value={bucket.total ? bucket.correct / bucket.total : 0} />
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
