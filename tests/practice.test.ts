import { expect, test } from 'bun:test'
import {
  isLastQuestion,
  nextQuestion,
  pickChoice,
  PRACTICE_LENGTH,
  startPractice,
} from '../src/practice'

test('starts with 10 different questions', () => {
  const { questions } = startPractice()
  expect(questions).toHaveLength(10)
  expect(new Set(questions.map(({ id }) => id)).size).toBe(10)
})

test('records whether the choice was correct', () => {
  const start = startPractice()
  const { topic, description, wrongDescriptions } = start.questions[0]
  expect(pickChoice(start, description).answers).toEqual([{ topic, correct: true }])
  expect(pickChoice(start, wrongDescriptions[0]).answers).toEqual([
    { topic, correct: false },
  ])
})

test('only the first choice counts', () => {
  const start = startPractice()
  const { description, wrongDescriptions } = start.questions[0]
  const picked = pickChoice(start, wrongDescriptions[0])
  expect(pickChoice(picked, description)).toBe(picked)
})

test('moves through all the questions with fresh choices', () => {
  let practice = startPractice()
  while (!isLastQuestion(practice)) {
    practice = nextQuestion(pickChoice(practice, practice.choices[0]))
    const { description, wrongDescriptions } = practice.questions[practice.index]
    expect(practice.picked).toBeNull()
    expect([...practice.choices].sort()).toEqual(
      [description, ...wrongDescriptions].sort(),
    )
  }
  expect(practice.answers).toHaveLength(PRACTICE_LENGTH - 1)
})
