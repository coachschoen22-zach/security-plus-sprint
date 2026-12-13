export type DomainId = 1 | 2 | 3 | 4 | 5
export type ChoiceId = 'A' | 'B' | 'C' | 'D'
export type PlanId = '14' | '30'

export interface Choice {
  id: ChoiceId
  text: string
}

export interface Question {
  id: string
  domain: DomainId
  topic: string
  stem: string
  choices: [Choice, Choice, Choice, Choice]
  answer: ChoiceId
  why: Record<ChoiceId, string>
}

export interface Flashcard {
  id: string
  domain: DomainId
  front: string
  back: string
  trap?: string
}

export interface CardProgress {
  status: 'new' | 'review' | 'mastered'
  intervalDays: number
  due: string
  lapses: number
  reviews: number
}

export interface Acronym {
  id: string
  term: string
  expansion: string
  note: string
}

export interface PortRow {
  id: string
  port: string
  transport: string
  service: string
  secure: 'yes' | 'no' | 'depends'
  note: string
}

export interface CryptoRow {
  id: string
  name: string
  klass: 'Symmetric' | 'Asymmetric' | 'Hash' | 'MAC' | 'Key exchange' | 'Password' | 'PKI' | 'Platform' | 'Concept'
  purpose: string
  status: 'Current' | 'Use with care' | 'Deprecated'
  note: string
}

export interface GuideBlock {
  type: 'h' | 'p' | 'ul' | 'note'
  text?: string
  items?: string[]
  tone?: 'ops' | 'trap' | 'exam'
  title?: string
}

export interface Guide {
  domain: DomainId
  summary: string
  blocks: GuideBlock[]
}

export interface PlanTask {
  id: string
  label: string
  href?: string
}

export interface PlanDay {
  day: number
  title: string
  focus: string
  opsNote?: string
  tasks: PlanTask[]
}

export interface BankRecord {
  selected: ChoiceId
  correct: boolean
  flagged: boolean
  answeredAt: string
}

export interface PqRecord {
  best: number
  last: number
  attempts: number
}

export interface MockQuestionResult {
  id: string
  selected: ChoiceId | null
  correct: boolean
  flagged: boolean
}

export interface MockSummary {
  id: string
  startedAt: number
  submittedAt: number
  timedOut: boolean
  score: number
  correct: number
  total: number
  domain: Record<DomainId, { correct: number; total: number }>
  questions: MockQuestionResult[]
}

export interface InProgressMock {
  id: string
  startedAt: number
  questionIds: string[]
  answers: Record<string, ChoiceId>
  flagged: string[]
}

export interface DiagnosticState {
  answers: Record<string, ChoiceId>
  completedAt: string | null
  draft: Record<string, ChoiceId> | null
}

export interface Progress {
  version: 1
  updatedAt: string
  activePlan: PlanId
  streak: { count: number; last: string | null }
  milestones: Record<string, boolean>
  diagnostic: DiagnosticState
  flags: Record<string, boolean>
  bank: Record<string, BankRecord>
  cards: Record<string, CardProgress>
  pbq: Record<string, PqRecord>
  mocks: MockSummary[]
  inProgressMock: InProgressMock | null
}

export interface GradeCheck {
  id: string
  ok: boolean
  label: string
  detail: string
}

export interface GradeResult {
  score: number
  correct: number
  total: number
  checks: GradeCheck[]
}
