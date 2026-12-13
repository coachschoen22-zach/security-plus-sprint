import { useMemo, useState } from 'react'
import { DOMAINS, domainById } from '../data/domains'
import { GUIDES } from '../data/guides'
import { cn } from '../lib/cn'
import type { DomainId, GuideBlock } from '../types'
import { useProgress } from '../state/progress'

export function GuidesView({ domainParam }: { domainParam: string | null }) {
  const initial = domainParam && ['1', '2', '3', '4', '5'].includes(domainParam) ? (Number(domainParam) as DomainId) : 1
  const [domain, setDomain] = useState<DomainId>(initial)
  const [query, setQuery] = useState('')
  const { markActive } = useProgress()
  const guide = GUIDES.find((item) => item.domain === domain) ?? GUIDES[0]!
  const info = domainById(guide.domain)
  const needle = query.trim().toLowerCase()
  const blocks = useMemo(() => filterBlocks(guide.blocks, needle), [guide, needle])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Study guides</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          High-yield notes for the five SY0-801 domains. Written for someone who already administers systems: the familiar material is marked, and the traps are called out.
        </p>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {DOMAINS.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setDomain(item.id)
              markActive()
            }}
            className={cn(
              'shrink-0 rounded-full border px-3 py-1.5 text-sm',
              item.id === domain ? 'border-accent bg-soft font-medium' : 'border-line',
            )}
          >
            {item.code} {item.short}
            <span className="ml-1 font-mono text-xs text-faint">{item.weightLabel}</span>
          </button>
        ))}
      </div>
      <label className="block text-sm" htmlFor="guide-search">
        <span className="text-faint">Search this guide</span>
        <input
          id="guide-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="mt-1 w-full rounded-md border border-line bg-card px-3 py-2"
          placeholder="Try RPO, OCSP, prompt injection…"
        />
      </label>
      <article className="space-y-4">
        <header>
          <p className="font-mono text-xs text-faint">{info.code} · {info.weightLabel}</p>
          <h2 className="text-xl font-semibold">{info.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{guide.summary}</p>
        </header>
        {blocks.length === 0 && <p className="text-sm text-muted">Nothing in this guide matches that search.</p>}
        {blocks.map((block, index) => (
          <Block key={`${domain}-${index}`} block={block} />
        ))}
      </article>
    </div>
  )
}

function filterBlocks(blocks: GuideBlock[], needle: string): GuideBlock[] {
  if (!needle) return blocks
  return blocks.filter((block) => {
    const hay = [block.text, block.title, ...(block.items ?? [])].join(' ').toLowerCase()
    return hay.includes(needle)
  })
}

function Block({ block }: { block: GuideBlock }) {
  if (block.type === 'h') return <h3 className="pt-2 text-base font-semibold">{block.text}</h3>
  if (block.type === 'p') return <p className="text-sm leading-relaxed text-muted">{block.text}</p>
  if (block.type === 'ul') {
    return (
      <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
        {(block.items ?? []).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    )
  }
  const tone = block.tone === 'trap' ? 'border-fail/40 bg-failsoft' : block.tone === 'exam' ? 'border-warn/40 bg-warnsoft' : 'border-line bg-soft'
  return (
    <aside className={`rounded-md border px-3 py-3 text-sm leading-relaxed ${tone}`}>
      <p className="font-medium text-ink">{block.title}</p>
      <p className="mt-1 text-muted">{block.text}</p>
    </aside>
  )
}
