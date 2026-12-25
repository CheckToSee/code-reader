import { questions, shuffle, shuffleChoices } from './questions'
import type { Question, Topic } from './types'

export const PRACTICE_LENGTH = 10

export type PracticeAnswer = { topic: Topic; correct: boolean }

export type Practice = {
  questions: Question[]
  /** Which question is on screen, counting from 0. */
  index: number
  /** The 4 descriptions for that question, already shuffled. */
  choices: string[]
  /** The chosen description, or null while still deciding. */
  picked: string | null
  /** One entry per answered question, oldest first. */
  answers: PracticeAnswer[]
}

export function startPractice(): Practice {
  const picks = shuffle(questions).slice(0, PRACTICE_LENGTH)
  return {
    questions: picks,
    index: 0,
    choices: shuffleChoices(picks[0]),
    picked: null,
    answers: [],
  }
}

/** Record a choice. Only the first one for each question counts. */
export function pickChoice(practice: Practice, choice: string): Practice {
  if (practice.picked !== null) return practice
  const { topic, description } = practice.questions[practice.index]
  return {
    ...practice,
    picked: choice,
    answers: [...practice.answers, { topic, correct: choice === description }],
  }
}

export function isLastQuestion(practice: Practice): boolean {
  return practice.index === practice.questions.length - 1
}

export function nextQuestion(practice: Practice): Practice {
  const index = practice.index + 1
  return {
    ...practice,
    index,
    choices: shuffleChoices(practice.questions[index]),
    picked: null,
  }
}
