import type {
  BankRecord,
  CardProgress,
  ChoiceId,
  DiagnosticState,
  DomainId,
  InProgressMock,
  MockSummary,
  PlanId,
  Progress,
  PqRecord,
} from '../types'

export const PROGRESS_KEY = 'secplus-sy0801-progress-v1'
export const APP_MARKER = 'secplus-sprint'

const CHOICES = new Set(['A', 'B', 'C', 'D'])

export interface MemoryStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function freshProgress(now = new Date()): Progress {
  return {
    version: 1,
    updatedAt: now.toISOString(),
    activePlan: '14',
    streak: { count: 0, last: null },
    milestones: {},
    diagnostic: { answers: {}, completedAt: null, draft: {} },
    flags: {},
    bank: {},
    cards: {},
    pbq: {},
    mocks: [],
    inProgressMock: null,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function choice(value: unknown): ChoiceId | null {
  return typeof value === 'string' && CHOICES.has(value) ? (value as ChoiceId) : null
}

function num(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function str(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

function normalizeDiagnostic(value: unknown): DiagnosticState {
  if (!isRecord(value)) return { answers: {}, completedAt: null, draft: {} }
  const answers: Record<string, ChoiceId> = {}
  if (isRecord(value.answers)) {
    for (const [id, selected] of Object.entries(value.answers)) {
      const c = choice(selected)
      if (c) answers[id] = c
    }
  }
  const completedAt = str(value.completedAt)
  let draft: Record<string, ChoiceId> | null = null
  if (isRecord(value.draft)) {
    draft = {}
    for (const [id, selected] of Object.entries(value.draft)) {
      const c = choice(selected)
      if (c) draft[id] = c
    }
  } else if (!completedAt) {
    draft = {}
  }
  return { answers, completedAt, draft }
}

function normalizeFlags(value: unknown): Record<string, boolean> {
  if (!isRecord(value)) return {}
  const flags: Record<string, boolean> = {}
  for (const [id, on] of Object.entries(value)) {
    if (on === true) flags[id] = true
  }
  return flags
}

function normalizeBank(value: unknown): Record<string, BankRecord> {
  if (!isRecord(value)) return {}
  const bank: Record<string, BankRecord> = {}
  for (const [id, raw] of Object.entries(value)) {
    if (!isRecord(raw)) continue
    const selected = choice(raw.selected)
    if (!selected) continue
    bank[id] = {
      selected,
      correct: raw.correct === true,
      flagged: raw.flagged === true,
      answeredAt: str(raw.answeredAt) ?? new Date(0).toISOString(),
    }
  }
  return bank
}

function normalizeCards(value: unknown): Record<string, CardProgress> {
  if (!isRecord(value)) return {}
  const cards: Record<string, CardProgress> = {}
  for (const [id, raw] of Object.entries(value)) {
    if (!isRecord(raw)) continue
    const status = raw.status === 'review' || raw.status === 'mastered' || raw.status === 'new' ? raw.status : null
    const due = str(raw.due)
    if (!status || !due) continue
    cards[id] = {
      status,
      intervalDays: Math.max(0, num(raw.intervalDays)),
      due,
      lapses: Math.max(0, num(raw.lapses)),
      reviews: Math.max(0, num(raw.reviews)),
    }
  }
  return cards
}

function normalizePbq(value: unknown): Record<string, PqRecord> {
  if (!isRecord(value)) return {}
  const pbq: Record<string, PqRecord> = {}
  for (const [id, raw] of Object.entries(value)) {
    if (!isRecord(raw)) continue
    const best = Math.min(100, Math.max(0, num(raw.best)))
    pbq[id] = {
      best,
      last: Math.min(100, Math.max(0, num(raw.last))),
      attempts: Math.max(0, Math.round(num(raw.attempts))),
    }
  }
  return pbq
}

function normalizeDomainSlice(value: unknown): Record<DomainId, { correct: number; total: number }> {
  const base: Record<DomainId, { correct: number; total: number }> = {
    1: { correct: 0, total: 0 },
    2: { correct: 0, total: 0 },
    3: { correct: 0, total: 0 },
    4: { correct: 0, total: 0 },
    5: { correct: 0, total: 0 },
  }
  if (!isRecord(value)) return base
  for (const key of Object.keys(base) as unknown as DomainId[]) {
    const raw = value[String(key)]
    if (!isRecord(raw)) continue
    base[key] = {
      correct: Math.max(0, num(raw.correct)),
      total: Math.max(0, num(raw.total)),
    }
  }
  return base
}

function normalizeMocks(value: unknown): MockSummary[] {
  if (!Array.isArray(value)) return []
  const mocks: MockSummary[] = []
  for (const raw of value) {
    if (!isRecord(raw)) continue
    const id = str(raw.id)
    if (!id) continue
    const questions = Array.isArray(raw.questions)
      ? raw.questions.flatMap((item) => {
          if (!isRecord(item) || !str(item.id)) return []
          const selected = item.selected == null ? null : choice(item.selected)
          return [
            {
              id: String(item.id),
              selected,
              correct: item.correct === true,
              flagged: item.flagged === true,
            },
          ]
        })
      : []
    mocks.push({
      id,
      startedAt: num(raw.startedAt),
      submittedAt: num(raw.submittedAt),
      timedOut: raw.timedOut === true,
      score: Math.min(900, Math.max(100, num(raw.score, 100))),
      correct: Math.max(0, num(raw.correct)),
      total: Math.max(0, num(raw.total)),
      domain: normalizeDomainSlice(raw.domain),
      questions,
    })
  }
  return mocks.slice(-8)
}

function normalizeInProgress(value: unknown): InProgressMock | null {
  if (!isRecord(value)) return null
  const id = str(value.id)
  if (!id || !Array.isArray(value.questionIds)) return null
  const questionIds = value.questionIds.filter((q): q is string => typeof q === 'string')
  const answers: Record<string, ChoiceId> = {}
  if (isRecord(value.answers)) {
    for (const [qid, selected] of Object.entries(value.answers)) {
      const c = choice(selected)
      if (c) answers[qid] = c
    }
  }
  const flagged = Array.isArray(value.flagged) ? value.flagged.filter((q): q is string => typeof q === 'string') : []
  return { id, startedAt: num(value.startedAt, Date.now()), questionIds, answers, flagged }
}

export function normalizeProgress(input: unknown): Progress | null {
  if (!isRecord(input)) return null
  if (input.version !== 1) return null
  const activePlan: PlanId = input.activePlan === '30' ? '30' : '14'
  const streakRaw = isRecord(input.streak) ? input.streak : {}
  const milestones: Record<string, boolean> = {}
  if (isRecord(input.milestones)) {
    for (const [id, done] of Object.entries(input.milestones)) {
      if (done === true) milestones[id] = true
    }
  }
  return {
    version: 1,
    updatedAt: str(input.updatedAt) ?? new Date().toISOString(),
    activePlan,
    streak: {
      count: Math.max(0, Math.round(num(streakRaw.count))),
      last: str(streakRaw.last),
    },
    milestones,
    diagnostic: normalizeDiagnostic(input.diagnostic),
    flags: normalizeFlags(input.flags),
    bank: normalizeBank(input.bank),
    cards: normalizeCards(input.cards),
    pbq: normalizePbq(input.pbq),
    mocks: normalizeMocks(input.mocks),
    inProgressMock: normalizeInProgress(input.inProgressMock),
  }
}

export interface ExportBundle {
  app: typeof APP_MARKER
  exam: 'SY0-801'
  version: 1
  exportedAt: string
  progress: Progress
}

export function exportBundle(progress: Progress, now = new Date()): ExportBundle {
  return {
    app: APP_MARKER,
    exam: 'SY0-801',
    version: 1,
    exportedAt: now.toISOString(),
    progress,
  }
}

export function parseProgressPayload(input: unknown): Progress | null {
  if (!isRecord(input)) return null
  if (input.app === APP_MARKER && isRecord(input.progress)) return normalizeProgress(input.progress)
  return normalizeProgress(input)
}

function browserStorage(): MemoryStorage | null {
  try {
    if (typeof localStorage === 'undefined') return null
    return localStorage
  } catch {
    return null
  }
}

export function loadProgress(storage: MemoryStorage | null = browserStorage()): Progress {
  if (!storage) return freshProgress()
  try {
    const raw = storage.getItem(PROGRESS_KEY)
    if (!raw) return freshProgress()
    return parseProgressPayload(JSON.parse(raw)) ?? freshProgress()
  } catch {
    return freshProgress()
  }
}

export function saveProgress(progress: Progress, storage: MemoryStorage | null = browserStorage()): void {
  if (!storage) return
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(exportBundle(progress)))
  } catch {
    /* private mode or a full quota should not crash the study session */
  }
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  const chunk = 0x8000
  let binary = ''
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

export function base64UrlToBytes(value: string): Uint8Array {
  const pad = value.length % 4 === 0 ? '' : '='.repeat(4 - (value.length % 4))
  const b64 = value.replaceAll('-', '+').replaceAll('_', '/') + pad
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export async function toCompactCode(progress: Progress): Promise<string> {
  const json = JSON.stringify(exportBundle(progress))
  const stream = new Blob([new TextEncoder().encode(json)])
    .stream()
    .pipeThrough(new CompressionStream('gzip'))
  const buf = new Uint8Array(await new Response(stream).arrayBuffer())
  return `SPZ1.${bytesToBase64Url(buf)}`
}

export async function fromCompactCode(code: string): Promise<Progress | null> {
  const trimmed = code.trim()
  if (!trimmed.startsWith('SPZ1.')) return null
  try {
    const bytes = base64UrlToBytes(trimmed.slice(5))
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
    const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))
    const text = await new Response(stream).text()
    return parseProgressPayload(JSON.parse(text))
  } catch {
    return null
  }
}

export async function parseImportText(text: string): Promise<Progress | null> {
  const trimmed = text.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('SPZ1.')) return fromCompactCode(trimmed)
  try {
    return parseProgressPayload(JSON.parse(trimmed))
  } catch {
    return null
  }
}
