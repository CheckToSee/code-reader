import questionData from './questions.json'
import type { Question } from './types'

export const questions = questionData as Question[]

export function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** The 4 descriptions for a question, in random order. */
export function shuffleChoices(question: Question): string[] {
  return shuffle([question.description, ...question.wrongDescriptions])
}

/**
 * Drop the current question from the queue. Once every question has been
 * shown, go around again, without showing the same one twice in a row.
 */
export function takeNext([current, ...rest]: Question[]): Question[] {
  if (rest.length > 0) return rest
  return shuffle(questions.filter((question) => question !== current))
}
