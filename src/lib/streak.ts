import type { Progress } from '../types'
import { addIsoDays, todayISO } from './dates'

export function effectiveStreak(streak: { count: number; last: string | null }, today: string): number {
  if (!streak.last || streak.count <= 0) return 0
  if (streak.last === today || streak.last === addIsoDays(today, -1)) return streak.count
  return 0
}

export function touchStreak(state: Progress, now = new Date()): Progress {
  const today = todayISO(now)
  if (state.streak.last === today) return state
  const yesterday = addIsoDays(today, -1)
  const count = state.streak.last === yesterday ? state.streak.count + 1 : 1
  return {
    ...state,
    streak: { count, last: today },
    updatedAt: now.toISOString(),
  }
}
