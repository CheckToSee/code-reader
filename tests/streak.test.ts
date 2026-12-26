import { expect, test } from 'bun:test'
import { questions } from '../src/questions'
import { answerStreak, checkTime, QUESTION_MS, startStreak } from '../src/streak'

test('a correct choice adds one and moves on', () => {
  const start = startStreak(0)
  const next = answerStreak(start, start.queue[0].description, 1000)
  expect(next.score).toBe(1)
  expect(next.ended).toBeNull()
  expect(next.queue[0]).toBe(start.queue[1])
})

test('a wrong choice ends the run on the same question', () => {
  const start = startStreak(0)
  const wrong = start.queue[0].wrongDescriptions[0]
  const over = answerStreak(start, wrong, 1000)
  expect(over).toMatchObject({ score: 0, ended: 'wrong', picked: wrong })
  expect(over.queue[0]).toBe(start.queue[0])
})

test('nothing counts after the run ends', () => {
  const start = startStreak(0)
  const over = answerStreak(start, start.queue[0].wrongDescriptions[0], 1000)
  expect(answerStreak(over, start.queue[0].description, 2000)).toBe(over)
  expect(checkTime(over, QUESTION_MS)).toBe(over)
})

test('each question gets the full time', () => {
  const start = startStreak(0)
  expect(start.endsAt).toBe(QUESTION_MS)
  const next = answerStreak(start, start.queue[0].description, 15_000)
  expect(next.endsAt).toBe(15_000 + QUESTION_MS)
})

test('running out of time ends the run and keeps the score', () => {
  const start = startStreak(0)
  const next = answerStreak(start, start.queue[0].description, 1000)
  expect(checkTime(next, next.endsAt - 1)).toBe(next)
  expect(checkTime(next, next.endsAt)).toMatchObject({
    score: 1,
    ended: 'time',
    picked: null,
  })
})

test('a correct choice that comes too late does not count', () => {
  const start = startStreak(0)
  const late = answerStreak(start, start.queue[0].description, QUESTION_MS)
  expect(late).toMatchObject({ score: 0, ended: 'time' })
})

test('shows every question before repeating, and never twice in a row', () => {
  let streak = startStreak(0)
  const shown = [streak.queue[0].id]
  for (let i = 0; i < questions.length; i++) {
    streak = answerStreak(streak, streak.queue[0].description, 0)
    shown.push(streak.queue[0].id)
  }
  expect(new Set(shown.slice(0, questions.length)).size).toBe(questions.length)
  expect(shown[questions.length]).not.toBe(shown[questions.length - 1])
  expect(streak.score).toBe(questions.length)
})
