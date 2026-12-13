import { addIsoDays } from './dates'
import type { CardProgress } from '../types'

export function rateCard(
  prev: CardProgress | undefined,
  rating: 'review' | 'mastered',
  today: string,
): CardProgress {
  const base: CardProgress = prev ?? {
    status: 'new',
    intervalDays: 0,
    due: today,
    lapses: 0,
    reviews: 0,
  }
  if (rating === 'review') {
    return {
      status: 'review',
      intervalDays: 1,
      due: addIsoDays(today, 1),
      lapses: base.lapses + (base.status === 'mastered' ? 1 : 0),
      reviews: base.reviews + 1,
    }
  }
  const grown = base.status === 'mastered' ? Math.min(21, Math.max(3, base.intervalDays * 2)) : 3
  return {
    status: 'mastered',
    intervalDays: grown,
    due: addIsoDays(today, grown),
    lapses: base.lapses,
    reviews: base.reviews + 1,
  }
}

export function isDue(card: CardProgress | undefined, today: string): boolean {
  if (!card || card.status === 'new') return true
  return card.due <= today
}
