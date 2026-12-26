import { questions, shuffle, shuffleChoices, takeNext } from './questions'
import type { Question } from './types'

/** How long you get for each question. */
export const QUESTION_MS = 20_000

export type Streak = {
  /** Questions in the order they will be shown. The first is on screen. */
  queue: Question[]
  /** The 4 descriptions for the question on screen, already shuffled. */
  choices: string[]
  /** How many were answered correctly in a row. */
  score: number
  /** The time (from Date.now()) at which this question runs out. */
  endsAt: number
  /** Why the run ended, or null while it is going. */
  ended: 'wrong' | 'time' | null
  /** The wrong choice that ended the run, if there was one. */
  picked: string | null
}

function showQuestion(queue: Question[], score: number, now: number): Streak {
  return {
    queue,
    choices: shuffleChoices(queue[0]),
    score,
    endsAt: now + QUESTION_MS,
    ended: null,
    picked: null,
  }
}

export function startStreak(now: number): Streak {
  return showQuestion(shuffle(questions), 0, now)
}

/** End the run if the question has run out of time. */
export function checkTime(streak: Streak, now: number): Streak {
  if (streak.ended || now < streak.endsAt) return streak
  return { ...streak, ended: 'time' }
}

/** A correct choice moves on to the next question. A wrong one ends the run. */
export function answerStreak(
  streak: Streak,
  choice: string,
  now: number,
): Streak {
  // The time may have run out since the last tick.
  const current = checkTime(streak, now)
  if (current.ended) return current

  if (choice !== current.queue[0].description) {
    return { ...current, ended: 'wrong', picked: choice }
  }
  return showQuestion(takeNext(current.queue), current.score + 1, now)
}
