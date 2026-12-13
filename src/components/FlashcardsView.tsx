import { useEffect, useMemo, useState } from 'react'
import { DOMAINS } from '../data/domains'
import { FLASHCARDS } from '../data/flashcards'
import { cn } from '../lib/cn'
import { isDue } from '../lib/srs'
import type { DomainId } from '../types'
import { useProgress } from '../state/progress'
import { Button } from './ui'

type Queue = 'due' | 'all' | 'review' | 'mastered'

export function FlashcardsView({ domainParam, queueParam }: { domainParam: string | null; queueParam: string | null }) {
  const { progress, rate, today } = useProgress()
  const [domain, setDomain] = useState<DomainId | 0>(domainParam && ['1', '2', '3', '4', '5'].includes(domainParam) ? (Number(domainParam) as DomainId) : 0)
  const [queue, setQueue] = useState<Queue>(queueParam === 'due' || queueParam === 'review' || queueParam === 'mastered' ? queueParam : 'due')
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const cards = useMemo(() => {
    return FLASHCARDS.filter((card) => {
      if (domain !== 0 && card.domain !== domain) return false
      const state = progress.cards[card.id]
      if (queue === 'all') return true
      if (queue === 'mastered') return state?.status === 'mastered'
      if (queue === 'review') return state?.status === 'review'
      return isDue(state, today)
    }).sort((a, b) => {
      const as = progress.cards[a.id]
      const bs = progress.cards[b.id]
      const rank = (status?: string) => (status === 'review' ? 0 : status === 'mastered' ? 2 : 1)
      return rank(as?.status) - rank(bs?.status)
    })
  }, [domain, progress.cards, queue, today])

  const safeIndex = cards.length === 0 ? 0 : index % cards.length
  const card = cards[safeIndex]

  useEffect(() => {
    setFlipped(false)
  }, [card?.id])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const tag = (event.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (document.querySelector('[role="dialog"]')) return
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault()
        setFlipped((value) => !value)
      }
      if (event.key === 'ArrowRight') setIndex((n) => n + 1)
      if (event.key === 'ArrowLeft') setIndex((n) => Math.max(0, n - 1))
      if (event.key === '1' && card) {
        rate(card.id, 'review')
        setIndex((n) => n + 1)
      }
      if (event.key === '2' && card) {
        rate(card.id, 'mastered')
        setIndex((n) => n + 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [card, rate])

  const mastered = FLASHCARDS.filter((item) => progress.cards[item.id]?.status === 'mastered').length
  const due = FLASHCARDS.filter((item) => isDue(progress.cards[item.id], today)).length

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Flashcards</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          {FLASHCARDS.length} cards. Needs Review comes back tomorrow. Mastered starts at 3 days and doubles up to 21. Space flips. 1 marks needs review. 2 marks mastered.
        </p>
        <p className="mt-1 text-xs text-faint">{due} due · {mastered} mastered · {FLASHCARDS.length - Object.keys(progress.cards).length} unseen</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Filter label="All domains" active={domain === 0} onClick={() => { setDomain(0); setIndex(0) }} />
        {DOMAINS.map((item) => (
          <Filter key={item.id} label={item.short} active={domain === item.id} onClick={() => { setDomain(item.id); setIndex(0) }} />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {(['due', 'review', 'mastered', 'all'] as const).map((value) => (
          <Filter key={value} label={value === 'due' ? 'Due' : value === 'review' ? 'Needs review' : value === 'mastered' ? 'Mastered' : 'All cards'} active={queue === value} onClick={() => { setQueue(value); setIndex(0) }} />
        ))}
      </div>
      {!card && <p className="text-sm text-muted">Nothing in this queue. Switch to All cards or another domain.</p>}
      {card && (
        <div>
          <button className="card-scene block w-full text-left" onClick={() => setFlipped((value) => !value)} aria-pressed={flipped} aria-label="Flip card">
            <div key={flipped ? `${card.id}-back` : `${card.id}-front`} className="card-flip min-h-[16rem] rounded-lg border border-line bg-card p-5 shadow-card">
              {flipped ? (
                <>
                  <p className="text-xs text-faint">Answer · tap to flip back</p>
                  <p className="mt-3 text-sm leading-relaxed">{card.back}</p>
                  {card.trap && <p className="mt-3 text-sm leading-relaxed text-muted">{card.trap}</p>}
                </>
              ) : (
                <>
                  <p className="text-xs text-faint">Domain {card.domain} · tap or press space</p>
                  <p className="mt-4 text-lg font-medium leading-snug">{card.front}</p>
                </>
              )}
            </div>
          </button>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => { rate(card.id, 'review'); setIndex((n) => n + 1) }}>
              Needs review
            </Button>
            <Button onClick={() => { rate(card.id, 'mastered'); setIndex((n) => n + 1) }}>Mastered</Button>
            <Button variant="ghost" onClick={() => setIndex((n) => n + 1)}>Skip</Button>
          </div>
          <p className="mt-2 text-xs text-faint">
            {progress.cards[card.id]
              ? `${progress.cards[card.id]!.status} · due ${progress.cards[card.id]!.due}`
              : 'New card'}
          </p>
        </div>
      )}
    </div>
  )
}

function Filter({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button className={cn('rounded-full border px-3 py-1 text-sm', active ? 'border-accent bg-soft font-medium' : 'border-line')} onClick={onClick}>
      {label}
    </button>
  )
}
