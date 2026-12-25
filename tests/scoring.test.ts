import { describe, expect, test } from 'bun:test'
import {
  countLines,
  getAccuracy,
  getLinesPerMinute,
  getMostMissedTopics,
  getScore,
  getSlowestTopic,
  type Answer,
} from '../src/scoring'

function answer(changes: Partial<Answer> = {}): Answer {
  return { topic: 'strings', lines: 5, correct: true, ms: 5000, ...changes }
}

describe('countLines', () => {
  test('counts every line, including def', () => {
    expect(countLines('def f(x):\n    return x')).toBe(2)
  })

  test('skips blank lines', () => {
    expect(countLines('def f(x):\n\n    y = x\n    \n    return y\n')).toBe(3)
  })
})

describe('getScore', () => {
  test('is 0 with no answers', () => {
    expect(getScore([])).toBe(0)
  })

  test('is 0 when every answer is wrong', () => {
    expect(getScore([answer({ correct: false }), answer({ correct: false })])).toBe(0)
  })

  test('adds up lines from correct answers only', () => {
    const answers = [
      answer({ lines: 5 }),
      answer({ lines: 7, correct: false }),
      answer({ lines: 10 }),
    ]
    expect(getScore(answers)).toBe(15)
  })
})

describe('getLinesPerMinute', () => {
  test('scales a 45-second round up to a minute', () => {
    expect(getLinesPerMinute(30, 45_000)).toBe(40)
  })

  test('rounds to a whole number', () => {
    expect(getLinesPerMinute(10, 45_000)).toBe(13)
  })
})

describe('getAccuracy', () => {
  test('is null with no answers', () => {
    expect(getAccuracy([])).toBeNull()
  })

  test('is 0 when every answer is wrong', () => {
    expect(getAccuracy([answer({ correct: false })])).toBe(0)
  })

  test('rounds to a whole percentage', () => {
    expect(getAccuracy([answer(), answer(), answer({ correct: false })])).toBe(67)
  })
})

describe('getSlowestTopic', () => {
  test('is null with no answers', () => {
    expect(getSlowestTopic([])).toBeNull()
  })

  test('compares time per line, not time per question', () => {
    const answers = [
      answer({ topic: 'loops', lines: 10, ms: 10_000 }), // 1s per line
      answer({ topic: 'dicts', lines: 4, ms: 8_000 }), // 2s per line
    ]
    expect(getSlowestTopic(answers)).toBe('dicts')
  })

  test('combines all answers in a topic, including wrong ones', () => {
    const answers = [
      answer({ topic: 'lists', lines: 5, ms: 1_000 }),
      answer({ topic: 'strings', lines: 5, ms: 6_000 }),
      answer({ topic: 'lists', lines: 5, ms: 20_000, correct: false }),
    ]
    expect(getSlowestTopic(answers)).toBe('lists')
  })
})

describe('getMostMissedTopics', () => {
  test('is empty when nothing was missed', () => {
    expect(getMostMissedTopics([])).toEqual([])
    expect(getMostMissedTopics([answer()])).toEqual([])
  })

  test('counts wrong answers only', () => {
    const answers = [
      answer({ topic: 'loops' }),
      answer({ topic: 'loops' }),
      answer({ topic: 'dicts', correct: false }),
    ]
    expect(getMostMissedTopics(answers)).toEqual(['dicts'])
  })

  test('returns every topic that ties', () => {
    const answers = [
      answer({ topic: 'lists', correct: false }),
      answer({ topic: 'loops', correct: false }),
      answer({ topic: 'dicts', correct: false }),
      answer({ topic: 'loops', correct: false }),
      answer({ topic: 'lists', correct: false }),
    ]
    expect(getMostMissedTopics(answers)).toEqual(['lists', 'loops'])
  })
})
