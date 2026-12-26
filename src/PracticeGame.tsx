import { useEffect, useState } from 'react'
import { Layout } from './Layout'
import {
  isLastQuestion,
  nextQuestion,
  pickChoice,
  startPractice,
  type PracticeAnswer,
} from './practice'
import { QuestionCard } from './QuestionCard'
import type { Language } from './types'

type Props = {
  language: Language
  onFinish: (answers: PracticeAnswer[]) => void
  onQuit: () => void
  onRestart: () => void
}

export function PracticeGame({ language, onFinish, onQuit, onRestart }: Props) {
  const [practice, setPractice] = useState(startPractice)
  const { questions, index, choices, picked, answers } = practice
  const last = isLastQuestion(practice)

  function choose(choice: string) {
    setPractice(pickChoice(practice, choice))
  }

  function next() {
    if (last) onFinish(answers)
    else setPractice(nextQuestion(practice))
  }

  // No dependency list: the handler must always see the latest question.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Ignore held keys, and browser shortcuts such as Cmd+1.
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return

      if (event.key === 'Escape') {
        onQuit()
      } else if (event.key === 'Enter' && picked !== null) {
        event.preventDefault() // don't also click a focused button
        next()
      } else if (['1', '2', '3', '4'].includes(event.key)) {
        choose(choices[Number(event.key) - 1])
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <Layout
      onRestart={onRestart}
      footer={
        <>
          {picked === null ? (
            <span>
              <kbd>1</kbd>-<kbd>4</kbd> Choose
            </span>
          ) : (
            <button className="next" onClick={next}>
              <kbd>Enter</kbd> {last ? 'See results' : 'Next question'}
            </button>
          )}
          <button onClick={onQuit}>
            <kbd>Esc</kbd> Quit
          </button>
        </>
      }
    >
      <div className="progress">
        <span>
          Question {index + 1} of {questions.length}
        </span>
        <strong role="status">
          {picked !== null && (answers[index].correct ? 'Correct' : 'Not quite')}
        </strong>
      </div>
      <section key={index}>
        <QuestionCard
          question={questions[index]}
          language={language}
          choices={choices}
          picked={picked}
          revealed={picked !== null}
          onChoose={choose}
        />
      </section>
    </Layout>
  )
}
