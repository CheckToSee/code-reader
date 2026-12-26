import { questions, shuffle, shuffleChoices, takeNext } from './questions'
import { countLines, type Answer } from './scoring'
import type { Language, Question } from './types'

export const ROUND_MS = 60_000
export const PENALTY_MS = 3_000

export type Round = {
  language: Language
  /** Questions in the order they will be shown. The first is on screen. */
  queue: Question[]
  /** The 4 descriptions for the question on screen, already shuffled. */
  choices: string[]
  /** The time (from Date.now()) at which the round ends. */
  endsAt: number
  /** When the question on screen appeared. */
  questionStartedAt: number
  /** One entry per answered question, oldest first. */
  answers: Answer[]
}

export function startRound(language: Language, now: number): Round {
  const queue = shuffle(questions)
  return {
    language,
    queue,
    choices: shuffleChoices(queue[0]),
    endsAt: now + ROUND_MS,
    questionStartedAt: now,
    answers: [],
  }
}

/** Check the chosen description and move to the next question. */
export function answerQuestion(
  round: Round,
  choice: string,
  now: number,
): Round {
  const current = round.queue[0]
  const correct = choice === current.description
  const queue = takeNext(round.queue)

  return {
    language: round.language,
    queue,
    choices: shuffleChoices(queue[0]),
    endsAt: correct ? round.endsAt : round.endsAt - PENALTY_MS,
    questionStartedAt: now,
    answers: [
      ...round.answers,
      {
        topic: current.topic,
        lines: countLines(current.versions[round.language].code),
        correct,
        ms: now - round.questionStartedAt,
      },
    ],
  }
}
