import { useEffect } from 'react'
import { domainById } from '../data/domains'
import { cn } from '../lib/cn'
import type { ChoiceId, Question } from '../types'

export function QuestionCard({
  question,
  index,
  total,
  selected,
  revealed,
  flagged,
  onSelect,
  onToggleFlag,
  showTopic,
}: {
  question: Question
  index: number
  total: number
  selected: ChoiceId | null
  revealed: boolean
  flagged?: boolean
  onSelect: (id: ChoiceId) => void
  onToggleFlag?: () => void
  showTopic: boolean
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (document.querySelector('[role="dialog"]')) return
      const map: Record<string, ChoiceId> = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' }
      const choice = map[event.key]
      if (!choice || revealed) return
      event.preventDefault()
      onSelect(choice)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onSelect, revealed])

  const domain = domainById(question.domain)

  return (
    <article className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs text-faint">
        <span className="font-mono">
          {index + 1} / {total}
        </span>
        <span>
          {domain.code} {domain.short} · {domain.weightLabel}
        </span>
        {showTopic && <span className="rounded-full border border-line px-2 py-0.5">{question.topic}</span>}
        {onToggleFlag && (
          <button className={cn('ml-auto rounded-full border px-2 py-0.5', flagged ? 'border-warn bg-warnsoft text-warn' : 'border-line')} onClick={onToggleFlag}>
            {flagged ? 'Flagged' : 'Flag'}
          </button>
        )}
      </div>
      <h2 className="text-lg font-medium leading-snug" tabIndex={-1}>
        {question.stem}
      </h2>
      <div className="space-y-2">
        {question.choices.map((choice) => {
          const isSelected = selected === choice.id
          const isAnswer = choice.id === question.answer
          return (
            <button
              key={choice.id}
              data-choice={choice.id}
              disabled={revealed}
              onClick={() => onSelect(choice.id)}
              className={cn(
                'flex w-full items-start gap-3 rounded-md border px-3 py-3 text-left text-sm disabled:cursor-default',
                !revealed && isSelected && 'border-accent bg-soft',
                !revealed && !isSelected && 'border-line bg-card hover:border-accent',
                revealed && isAnswer && 'border-pass bg-passsoft',
                revealed && isSelected && !isAnswer && 'border-fail bg-failsoft',
                revealed && !isAnswer && !isSelected && 'border-line opacity-80',
              )}
            >
              <span className="mt-0.5 font-mono text-xs text-faint">{choice.id}</span>
              <span>{choice.text}</span>
            </button>
          )
        })}
      </div>
      {revealed && (
        <div className="space-y-2 rounded-md border border-line bg-bg p-3">
          <p className="text-sm font-medium">Why</p>
          <ul className="space-y-2">
            {question.choices.map((choice) => (
              <li key={choice.id} className="text-sm leading-relaxed text-muted">
                <span className={cn('font-medium', choice.id === question.answer ? 'text-pass' : 'text-ink')}>
                  {choice.id}. {choice.id === question.answer ? 'Correct. ' : 'Not this one. '}
                </span>
                {question.why[choice.id]}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}
