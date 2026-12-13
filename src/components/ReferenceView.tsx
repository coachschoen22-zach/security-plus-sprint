import { useMemo, useState } from 'react'
import { ACRONYMS } from '../data/acronyms'
import { CRYPTO_ROWS } from '../data/crypto'
import { PORTS } from '../data/ports'
import { cn } from '../lib/cn'
import { shuffle } from '../lib/random'
import type { Acronym } from '../types'
import { Button } from './ui'

type Tab = 'ports' | 'crypto' | 'acronyms'

export function ReferenceView({ tabParam, quizParam }: { tabParam: string | null; quizParam: string | null }) {
  const initial: Tab = tabParam === 'crypto' || tabParam === 'acronyms' ? tabParam : 'ports'
  const [tab, setTab] = useState<Tab>(initial)
  const [query, setQuery] = useState('')
  const [secure, setSecure] = useState<'all' | 'yes' | 'no'>('all')
  const [klass, setKlass] = useState('all')
  const needle = query.trim().toLowerCase()

  const ports = PORTS.filter((row) => {
    if (secure !== 'all' && row.secure !== secure) return false
    const hay = `${row.port} ${row.service} ${row.transport} ${row.note}`.toLowerCase()
    return hay.includes(needle)
  })
  const classes = ['all', ...Array.from(new Set(CRYPTO_ROWS.map((row) => row.klass)))]
  const crypto = CRYPTO_ROWS.filter((row) => {
    if (klass !== 'all' && row.klass !== klass) return false
    return `${row.name} ${row.purpose} ${row.note} ${row.status}`.toLowerCase().includes(needle)
  })
  const acronyms = ACRONYMS.filter((row) => `${row.term} ${row.expansion} ${row.note}`.toLowerCase().includes(needle))

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reference</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Ports, cryptography, and the acronym list. Search is instant. The acronym quiz is multiple choice so it works on a phone between tickets.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(['ports', 'crypto', 'acronyms'] as const).map((id) => (
          <button key={id} className={cn('rounded-full border px-3 py-1.5 text-sm', tab === id ? 'border-accent bg-soft font-medium' : 'border-line')} onClick={() => setTab(id)}>
            {id === 'ports' ? 'Ports and protocols' : id === 'crypto' ? 'Cryptography and PKI' : `Acronyms (${ACRONYMS.length})`}
          </button>
        ))}
      </div>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="w-full rounded-md border border-line bg-card px-3 py-2 text-sm"
        placeholder={tab === 'ports' ? 'Search port, service, or note' : tab === 'crypto' ? 'Search algorithm or concept' : 'Search acronym or expansion'}
        aria-label="Search the reference"
      />
      {tab === 'ports' && (
        <>
          <div className="flex gap-2 text-sm">
            {(['all', 'yes', 'no'] as const).map((value) => (
              <button key={value} className={cn('rounded-full border px-3 py-1', secure === value ? 'border-accent bg-soft' : 'border-line')} onClick={() => setSecure(value)}>
                {value === 'all' ? 'All' : value === 'yes' ? 'Encrypted' : 'Clear text'}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="bg-soft text-xs uppercase tracking-wide text-faint">
                <tr>
                  <th className="px-3 py-2 font-medium">Port</th>
                  <th className="px-3 py-2 font-medium">Transport</th>
                  <th className="px-3 py-2 font-medium">Service</th>
                  <th className="px-3 py-2 font-medium">Encrypted</th>
                  <th className="px-3 py-2 font-medium">Note</th>
                </tr>
              </thead>
              <tbody>
                {ports.map((row) => (
                  <tr key={row.id} className="border-t border-line align-top">
                    <td className="px-3 py-2 font-mono text-xs">{row.port}</td>
                    <td className="px-3 py-2">{row.transport}</td>
                    <td className="px-3 py-2">{row.service}</td>
                    <td className="px-3 py-2">{row.secure === 'yes' ? 'Yes' : row.secure === 'no' ? 'No' : 'Depends'}</td>
                    <td className="px-3 py-2 text-muted">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {ports.length === 0 && <p className="text-sm text-muted">No ports match.</p>}
        </>
      )}
      {tab === 'crypto' && (
        <>
          <div className="flex flex-wrap gap-2">
            {classes.map((value) => (
              <button key={value} className={cn('rounded-full border px-3 py-1 text-sm', klass === value ? 'border-accent bg-soft' : 'border-line')} onClick={() => setKlass(value)}>
                {value === 'all' ? 'All classes' : value}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="bg-soft text-xs uppercase tracking-wide text-faint">
                <tr>
                  <th className="px-3 py-2 font-medium">Name</th>
                  <th className="px-3 py-2 font-medium">Class</th>
                  <th className="px-3 py-2 font-medium">Purpose</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Exam note</th>
                </tr>
              </thead>
              <tbody>
                {crypto.map((row) => (
                  <tr key={row.id} className="border-t border-line align-top">
                    <td className="px-3 py-2 font-medium">{row.name}</td>
                    <td className="px-3 py-2">{row.klass}</td>
                    <td className="px-3 py-2">{row.purpose}</td>
                    <td className="px-3 py-2">{row.status}</td>
                    <td className="px-3 py-2 text-muted">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {tab === 'acronyms' && (
        <div className="space-y-4">
          <AcronymQuiz start={quizParam === '1'} pool={acronyms.length === ACRONYMS.length ? ACRONYMS : acronyms} />
          <ul className="divide-y divide-line rounded-lg border border-line bg-card">
            {acronyms.map((row) => (
              <li key={row.id} className="px-3 py-3">
                <p className="text-sm font-medium">
                  <span className="font-mono">{row.term}</span>
                  <span className="font-normal text-muted"> — {row.expansion}</span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{row.note}</p>
              </li>
            ))}
          </ul>
          {acronyms.length === 0 && <p className="text-sm text-muted">No acronyms match.</p>}
        </div>
      )}
    </div>
  )
}

function AcronymQuiz({ pool, start }: { pool: Acronym[]; start: boolean }) {
  const [active, setActive] = useState(start && pool.length >= 4)
  const [mode, setMode] = useState<'term' | 'def'>('term')
  const [cursor, setCursor] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [seen, setSeen] = useState(0)
  const order = useMemo(() => shuffle(pool), [pool])
  const item = order[cursor % Math.max(order.length, 1)]
  const choices = useMemo(() => {
    if (!item) return []
    const distractors = shuffle(order.filter((row) => row.id !== item.id)).slice(0, 3)
    return shuffle([item, ...distractors])
  }, [item, order])

  if (!active) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => pool.length >= 4 && setActive(true)} disabled={pool.length < 4}>
          Start acronym quiz
        </Button>
        <p className="text-xs text-faint">Twenty items. The note appears after you answer.</p>
      </div>
    )
  }
  if (!item) return null
  const prompt = mode === 'term' ? item.term : item.expansion

  function choose(id: string) {
    if (picked) return
    setPicked(id)
    setSeen((n) => n + 1)
    if (id === item!.id) setCorrectCount((n) => n + 1)
  }

  function next() {
    if (seen >= 20 || cursor + 1 >= order.length) {
      setActive(false)
      setCursor(0)
      setPicked(null)
      return
    }
    setCursor((n) => n + 1)
    setPicked(null)
  }

  return (
    <div className="rounded-lg border border-line bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-faint">
          Acronym quiz · {Math.min(seen + (picked ? 0 : 1), 20)} / 20 · {correctCount} correct
        </p>
        <button className="text-xs text-muted underline" onClick={() => setMode((m) => (m === 'term' ? 'def' : 'term'))}>
          {mode === 'term' ? 'Showing the acronym' : 'Showing the expansion'}
        </button>
      </div>
      <p className="mt-3 text-lg font-medium">{prompt}</p>
      <div className="mt-3 space-y-2">
        {choices.map((choice, index) => {
          const right = picked && choice.id === item.id
          const wrong = picked === choice.id && choice.id !== item.id
          return (
            <button
              key={choice.id}
              className={cn(
                'block w-full rounded-md border px-3 py-2 text-left text-sm',
                right && 'border-pass bg-passsoft',
                wrong && 'border-fail bg-failsoft',
                !picked && 'border-line hover:border-accent',
              )}
              onClick={() => choose(choice.id)}
            >
              <span className="font-mono text-xs text-faint">{index + 1} </span>
              {mode === 'term' ? choice.expansion : choice.term}
            </button>
          )
        })}
      </div>
      {picked && <p className="mt-3 text-sm leading-relaxed text-muted">{item.note}</p>}
      {picked && (
        <div className="mt-3">
          <Button onClick={next}>{seen >= 20 ? 'Finish' : 'Next'}</Button>
        </div>
      )}
    </div>
  )
}
