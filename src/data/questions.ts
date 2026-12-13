import type { Question } from '../types'
import { presentAll } from '../lib/present'
import { D1 } from './q1'
import { D2 } from './q2'
import { D3 } from './q3'
import { D4 } from './q4'
import { D5 } from './q5'

export const QUESTIONS: Question[] = presentAll([...D1, ...D2, ...D3, ...D4, ...D5])

const byId = new Map(QUESTIONS.map((q) => [q.id, q]))

export function questionById(id: string): Question | undefined {
  return byId.get(id)
}
