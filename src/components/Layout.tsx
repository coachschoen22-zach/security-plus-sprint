import { useEffect, useState } from 'react'
import { go, type RouteId } from '../lib/router'
import { cn } from '../lib/cn'
import { useProgress } from '../state/progress'
import { useTheme } from '../state/theme'
import { SyncModal } from './SyncModal'

const NAV: { id: RouteId; label: string; short: string }[] = [
  { id: 'dashboard', label: 'Dashboard', short: 'Home' },
  { id: 'plan', label: 'Sprint plan', short: 'Plan' },
  { id: 'diagnostic', label: 'Diagnostic', short: 'Baseline' },
  { id: 'guides', label: 'Study guides', short: 'Guides' },
  { id: 'reference', label: 'Reference', short: 'Reference' },
  { id: 'flashcards', label: 'Flashcards', short: 'Cards' },
  { id: 'quiz', label: 'Practice quiz', short: 'Quiz' },
  { id: 'mock', label: 'Mock exam', short: 'Mock' },
  { id: 'pbq', label: 'PBQ labs', short: 'Labs' },
]

const MOBILE = ['dashboard', 'plan', 'flashcards', 'quiz'] as const

export function Layout({
  route,
  children,
}: {
  route: RouteId
  children: React.ReactNode
}) {
  const { progress } = useProgress()
  const { theme, toggle } = useTheme()
  const [more, setMore] = useState(false)
  const [sync, setSync] = useState(false)
  const current = NAV.find((item) => item.id === route)

  useEffect(() => {
    setMore(false)
  }, [route])

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="h-1 bg-accent" />
      <div className="lg:grid lg:grid-cols-[15rem_1fr]">
        <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-card lg:flex">
          <div className="border-b border-line px-4 py-4">
            <p className="text-sm font-semibold tracking-tight">Security+ Sprint</p>
            <p className="font-mono text-[11px] text-faint">SY0-801 · V8</p>
          </div>
          <nav className="flex-1 space-y-0.5 overflow-y-auto p-2" aria-label="Primary">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => go(`#/${item.id}`)}
                aria-current={route === item.id ? 'page' : undefined}
                className={cn(
                  'block w-full rounded-md px-3 py-2 text-left text-sm',
                  route === item.id ? 'bg-soft font-medium text-ink' : 'text-muted hover:bg-soft',
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="border-t border-line p-3 text-[11px] leading-relaxed text-faint">
            Independent study aid. Not affiliated with CompTIA.
          </div>
        </aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-card/95 px-4 py-3 backdrop-blur">
            <div className="min-w-0 lg:hidden">
              <p className="truncate text-sm font-semibold">Security+ Sprint</p>
              <p className="font-mono text-[11px] text-faint">SY0-801</p>
            </div>
            <p className="hidden text-sm text-muted lg:block">{current?.label}</p>
            <div className="ml-auto flex items-center gap-2">
              {progress.inProgressMock && (
                <button className="rounded-full border border-warn bg-warnsoft px-2 py-1 text-xs text-warn" onClick={() => go('#/mock')}>
                  Mock in progress
                </button>
              )}
              <button className="rounded-md border border-line px-2 py-1 text-xs" onClick={() => setSync(true)}>
                Sync
              </button>
              <button className="rounded-md border border-line px-2 py-1 text-xs" onClick={toggle} aria-label="Toggle color theme">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          </header>
          <main id="main" className="mx-auto w-full max-w-5xl px-4 py-6 pb-24 lg:pb-10">
            {children}
          </main>
        </div>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-card lg:hidden" aria-label="Mobile">
        {MOBILE.map((id) => {
          const item = NAV.find((entry) => entry.id === id)!
          return (
            <button key={id} className={cn('px-1 py-2 text-[11px]', route === id ? 'font-semibold text-ink' : 'text-faint')} onClick={() => go(`#/${id}`)}>
              {item.short}
            </button>
          )
        })}
        <button className={cn('px-1 py-2 text-[11px]', more ? 'font-semibold text-ink' : 'text-faint')} onClick={() => setMore(true)}>
          More
        </button>
      </nav>
      {more && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-label="More sections">
          <button className="absolute inset-0 bg-ink/40" aria-label="Close menu" onClick={() => setMore(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-lg border border-line bg-card p-4">
            <div className="grid grid-cols-2 gap-2">
              {NAV.filter((item) => !(MOBILE as readonly string[]).includes(item.id)).map((item) => (
                <button key={item.id} className="rounded-md border border-line px-3 py-3 text-left text-sm" onClick={() => go(`#/${item.id}`)}>
                  {item.label}
                </button>
              ))}
              <button className="rounded-md border border-line px-3 py-3 text-left text-sm" onClick={() => { setMore(false); setSync(true) }}>
                Sync progress
              </button>
            </div>
          </div>
        </div>
      )}
      {sync && <SyncModal onClose={() => setSync(false)} />}
    </div>
  )
}
