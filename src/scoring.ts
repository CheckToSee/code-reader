import type { Topic } from './types'

/** What we remember about each answered question. */
export type Answer = {
  topic: Topic
  lines: number
  correct: boolean
  /** Time spent on the question, in milliseconds. */
  ms: number
}

/** Count the lines of code, skipping blank ones. */
export function countLines(code: string): number {
  return code.split('\n').filter((line) => line.trim() !== '').length
}

/** Total lines of code from correct answers. */
export function getScore(answers: Answer[]): number {
  return answers
    .filter((answer) => answer.correct)
    .reduce((total, answer) => total + answer.lines, 0)
}

export function getLinesPerMinute(score: number, roundMs: number): number {
  return Math.round((score * 60_000) / roundMs)
}

/** Percentage of answers that were correct, or null if there were none. */
export function getAccuracy(answers: { correct: boolean }[]): number | null {
  if (answers.length === 0) return null
  const correct = answers.filter((answer) => answer.correct).length
  return Math.round((correct / answers.length) * 100)
}

/** The topic with the most time per line, or null if there were no answers. */
export function getSlowestTopic(answers: Answer[]): Topic | null {
  const totals = new Map<Topic, { ms: number; lines: number }>()
  for (const { topic, ms, lines } of answers) {
    const total = totals.get(topic) ?? { ms: 0, lines: 0 }
    totals.set(topic, { ms: total.ms + ms, lines: total.lines + lines })
  }

  let slowest: Topic | null = null
  let slowestPace = -1
  for (const [topic, { ms, lines }] of totals) {
    const pace = ms / lines
    if (pace > slowestPace) {
      slowest = topic
      slowestPace = pace
    }
  }
  return slowest
}

/**
 * The topic with the most wrong answers. Several if they tie, and none if
 * everything was correct.
 */
export function getMostMissedTopics(
  answers: { topic: Topic; correct: boolean }[],
): Topic[] {
  const misses = new Map<Topic, number>()
  for (const { topic, correct } of answers) {
    if (!correct) misses.set(topic, (misses.get(topic) ?? 0) + 1)
  }
  const most = Math.max(...misses.values())
  return [...misses.keys()].filter((topic) => misses.get(topic) === most)
}
