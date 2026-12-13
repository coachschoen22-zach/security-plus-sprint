import type { DomainId } from '../types'

export interface DomainInfo {
  id: DomainId
  code: string
  title: string
  short: string
  weight: number
  weightLabel: string
  focus: string
}

export const PASSING_SCORE = 750
export const SCALE_MIN = 100
export const SCALE_MAX = 900
export const EXAM_QUESTIONS = 90
export const EXAM_MINUTES = 90

export const DOMAINS: DomainInfo[] = [
  {
    id: 1,
    code: '1.0',
    title: 'General Security Concepts',
    short: 'Concepts',
    weight: 0.16,
    weightLabel: '16%',
    focus: 'Security controls, change management, and cryptographic solutions.',
  },
  {
    id: 2,
    code: '2.0',
    title: 'Threats, Vulnerabilities, and Attacks',
    short: 'Threats',
    weight: 0.24,
    weightLabel: '24%',
    focus: 'Actors, vectors, malicious indicators, vulnerability priority, and AI security risks.',
  },
  {
    id: 3,
    code: '3.0',
    title: 'Security Architecture',
    short: 'Architecture',
    weight: 0.19,
    weightLabel: '19%',
    focus: 'Cloud and OT models, Zero Trust, data roles, and resilience metrics.',
  },
  {
    id: 4,
    code: '4.0',
    title: 'Security Operations',
    short: 'Operations',
    weight: 0.27,
    weightLabel: '27%',
    focus: 'Hardening, detection, identity, automation, and incident response.',
  },
  {
    id: 5,
    code: '5.0',
    title: 'Security Program Management and Oversight',
    short: 'Program',
    weight: 0.14,
    weightLabel: '14%',
    focus: 'Governance, risk decisions, and third-party oversight.',
  },
]

export function domainById(id: DomainId): DomainInfo {
  const found = DOMAINS.find((d) => d.id === id)
  if (!found) throw new Error(`Unknown domain ${id}`)
  return found
}
