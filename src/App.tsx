import { useEffect, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { DiagnosticView } from './components/DiagnosticView'
import { FlashcardsView } from './components/FlashcardsView'
import { GuidesView } from './components/GuidesView'
import { Layout } from './components/Layout'
import { MockView } from './components/MockView'
import { PbqView } from './components/PbqView'
import { PlanView } from './components/PlanView'
import { QuizView } from './components/QuizView'
import { ReferenceView } from './components/ReferenceView'
import { parseHash, type RouteId } from './lib/router'
import { ProgressProvider } from './state/progress'
import { ThemeProvider } from './state/theme'

const TITLES: Record<RouteId, string> = {
  dashboard: 'Dashboard',
  plan: 'Sprint plan',
  diagnostic: 'Diagnostic',
  guides: 'Study guides',
  reference: 'Reference',
  flashcards: 'Flashcards',
  quiz: 'Practice quiz',
  mock: 'Mock exam',
  pbq: 'PBQ labs',
}

export default function App() {
  const [location, setLocation] = useState(() => parseHash(window.location.hash))

  useEffect(() => {
    const sync = () => setLocation(parseHash(window.location.hash))
    window.addEventListener('hashchange', sync)
    if (!window.location.hash) window.location.hash = '#/dashboard'
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    document.title = `${TITLES[location.route]} · Security+ Sprint`
  }, [location.route])

  const params = location.params
  let view = <Dashboard />
  if (location.route === 'plan') view = <PlanView />
  if (location.route === 'diagnostic') view = <DiagnosticView />
  if (location.route === 'guides') view = <GuidesView key={params.get('domain') ?? '1'} domainParam={params.get('domain')} />
  if (location.route === 'reference') view = <ReferenceView key={`${params.get('tab') ?? 'ports'}-${params.get('quiz') ?? ''}`} tabParam={params.get('tab')} quizParam={params.get('quiz')} />
  if (location.route === 'flashcards') view = <FlashcardsView key={`${params.get('domain') ?? 'all'}-${params.get('queue') ?? 'due'}`} domainParam={params.get('domain')} queueParam={params.get('queue')} />
  if (location.route === 'quiz') view = <QuizView key={`${params.get('domain') ?? 'all'}-${params.get('filter') ?? ''}`} domainParam={params.get('domain')} filterParam={params.get('filter')} />
  if (location.route === 'mock') view = <MockView />
  if (location.route === 'pbq') view = <PbqView key={params.get('lab') ?? 'acl'} labParam={params.get('lab')} />

  return (
    <ThemeProvider>
      <ProgressProvider>
        <Layout route={location.route}>{view}</Layout>
      </ProgressProvider>
    </ThemeProvider>
  )
}
