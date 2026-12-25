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
