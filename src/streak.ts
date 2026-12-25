import { questions, shuffle, shuffleChoices, takeNext } from './questions'
import type { Question } from './types'

export type Streak = {
  /** Questions in the order they will be shown. The first is on screen. */
  queue: Question[]
  /** The 4 descriptions for the question on screen, already shuffled. */
  choices: string[]
  /** How many were answered correctly in a row. */
  score: number
  /** The wrong choice that ended the run, or null while it is going. */
  missed: string | null
}

export function startStreak(): Streak {
  const queue = shuffle(questions)
  return { queue, choices: shuffleChoices(queue[0]), score: 0, missed: null }
}

/** A correct choice moves on to the next question. A wrong one ends the run. */
export function answerStreak(streak: Streak, choice: string): Streak {
  if (streak.missed !== null) return streak
  if (choice !== streak.queue[0].description) {
    return { ...streak, missed: choice }
  }
  const queue = takeNext(streak.queue)
  return {
    queue,
    choices: shuffleChoices(queue[0]),
    score: streak.score + 1,
    missed: null,
  }
}
