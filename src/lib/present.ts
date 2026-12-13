import type { ChoiceId, Question } from '../types'

const LETTERS: ChoiceId[] = ['A', 'B', 'C', 'D']

/** Rotate choices so the correct letter is not stuck on A, while keeping the pairing of text and explanation. */
export function presentQuestion(question: Question, index: number): Question {
  const shift = index % 4
  if (shift === 0) return question
  const rotated = LETTERS.map((_, i) => question.choices[(i + shift) % 4]!)
  const remap = new Map<ChoiceId, ChoiceId>()
  const choices = rotated.map((choice, i) => {
    const letter = LETTERS[i]!
    remap.set(choice.id, letter)
    return { id: letter, text: choice.text }
  }) as Question['choices']
  const why = { A: '', B: '', C: '', D: '' } as Record<ChoiceId, string>
  for (const [from, to] of remap) why[to] = question.why[from]
  const answer = remap.get(question.answer)
  if (!answer) return question
  return { ...question, choices, answer, why }
}

export function presentAll(questions: Question[]): Question[] {
  return questions.map((question, index) => presentQuestion(question, index))
}
