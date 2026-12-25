import { expect, test } from 'bun:test'
import { questions } from '../src/questions'
import { answerStreak, startStreak } from '../src/streak'

test('a correct choice adds one and moves on', () => {
  const start = startStreak()
  const next = answerStreak(start, start.queue[0].description)
  expect(next.score).toBe(1)
  expect(next.missed).toBeNull()
  expect(next.queue[0]).toBe(start.queue[1])
})

test('a wrong choice ends the run on the same question', () => {
  const start = startStreak()
  const wrong = start.queue[0].wrongDescriptions[0]
  const ended = answerStreak(start, wrong)
  expect(ended.score).toBe(0)
  expect(ended.missed).toBe(wrong)
  expect(ended.queue[0]).toBe(start.queue[0])
})

test('nothing counts after a miss', () => {
  const start = startStreak()
  const ended = answerStreak(start, start.queue[0].wrongDescriptions[0])
  expect(answerStreak(ended, start.queue[0].description)).toBe(ended)
})

test('shows every question before repeating, and never twice in a row', () => {
  let streak = startStreak()
  const shown = [streak.queue[0].id]
  for (let i = 0; i < questions.length; i++) {
    streak = answerStreak(streak, streak.queue[0].description)
    shown.push(streak.queue[0].id)
  }
  expect(new Set(shown.slice(0, questions.length)).size).toBe(questions.length)
  expect(shown[questions.length]).not.toBe(shown[questions.length - 1])
  expect(streak.score).toBe(questions.length)
})
