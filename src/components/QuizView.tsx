import { useMemo, useState } from 'react'
import { DOMAINS } from '../data/domains'
import { QUESTIONS } from '../data/questions'
import { cn } from '../lib/cn'
import { shuffle } from '../lib/random'
import type { ChoiceId, DomainId, Question } from '../types'
import { useProgress } from '../state/progress'
import { QuestionCard } from './QuestionCard'
import { Button, Card } from './ui'

type Filter = 'all' | 'missed' | 'flagged' | DomainId

export function QuizView({ domainParam, filterParam }: { domainParam: string | null; filterParam: string | null }) {
  const initial: Filter = filterParam === 'missed' || filterParam === 'flagged'
    ? filterParam
    : domainParam && ['1', '2', '3', '4', '5'].includes(domainParam)
      ? (Number(domainParam) as DomainId)
      : 'all'
  const [filter, setFilter] = useState<Filter>(initial)
  const [length, setLength] = useState<10 | 20 | 'all'>(10)
  const [session, setSession] = useState<Question[] | null>(null)
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const { progress, answerBank, toggleFlag } = useProgress()

  const pool = useMemo(() => {
    return QUESTIONS.filter((question) => {
      if (filter === 'missed') return progress.bank[question.id]?.correct === false
      if (filter === 'flagged') return Boolean(progress.flags[question.id])
      if (filter === 'all') return true
      return question.domain === filter
    })
  }, [filter, progress.bank, progress.flags])

  function start() {
    const count = length === 'all' ? pool.length : Math.min(length, pool.length)
    setSession(shuffle(pool).slice(0, count))
    setIndex(0)
    setRevealed(false)
  }

  if (!session) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Practice quiz</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            {QUESTIONS.length} original scenario items. Study mode shows the explanation as soon as you answer, including why the other choices are wrong. These are not CompTIA items.
          </p>
        </div>
        <Card className="space-y-4 p-5">
          <div className="flex flex-wrap gap-2">
            <Chip active={filter === 'all'} onClick={() => setFilter('all')} label={`All (${QUESTIONS.length})`} />
            {DOMAINS.map((domain) => (
              <Chip key={domain.id} active={filter === domain.id} onClick={() => setFilter(domain.id)} label={`${domain.short} (${QUESTIONS.filter((q) => q.domain === domain.id).length})`} />
            ))}
            <Chip active={filter === 'missed'} onClick={() => setFilter('missed')} label="Missed" />
            <Chip active={filter === 'flagged'} onClick={() => setFilter('flagged')} label="Flagged" />
          </div>
          <div className="flex flex-wrap gap-2">
            {([10, 20, 'all'] as const).map((value) => (
              <Chip key={String(value)} active={length === value} onClick={() => setLength(value)} label={value === 'all' ? 'All in filter' : `${value} questions`} />
            ))}
          </div>
          <p className="text-sm text-muted">{pool.length} questions match this filter.</p>
          <Button onClick={start} disabled={pool.length === 0}>Start study set</Button>
        </Card>
      </div>
    )
  }

  const question = session[index]
  if (!question) {
    const correct = session.filter((item) => progress.bank[item.id]?.correct).length
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Set complete</h1>
        <p className="text-sm text-muted">
          {correct}/{session.length} correct on this set. This is raw accuracy, not a 100–900 exam score. The dashboard projection is the score that uses domain weights.
        </p>
        <Button onClick={() => setSession(null)}>Build another set</Button>
      </div>
    )
  }
  const record = progress.bank[question.id]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Practice quiz</h1>
        <button className="text-sm text-muted underline" onClick={() => setSession(null)}>End set</button>
      </div>
      <Card className="p-5">
        <QuestionCard
          question={question}
          index={index}
          total={session.length}
          selected={revealed ? record?.selected ?? null : record?.selected && session ? null : null}
          revealed={revealed}
          flagged={Boolean(progress.flags[question.id])}
          showTopic
          onToggleFlag={() => toggleFlag(question.id)}
          onSelect={(choice: ChoiceId) => {
            if (revealed) return
            answerBank(question.id, choice)
            setRevealed(true)
          }}
        />
        <div className="mt-4 flex justify-end gap-2">
          {revealed && (
            <Button
              onClick={() => {
                setRevealed(false)
                setIndex((n) => n + 1)
              }}
            >
              {index + 1 === session.length ? 'Finish' : 'Next'}
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

function Chip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button className={cn('rounded-full border px-3 py-1 text-sm', active ? 'border-accent bg-soft font-medium' : 'border-line')} onClick={onClick}>
      {label}
    </button>
  )
}
