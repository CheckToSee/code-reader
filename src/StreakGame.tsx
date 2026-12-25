import { useEffect, useState } from 'react'
import { loadBest } from './bestScore'
import { Layout } from './Layout'
import { QuestionCard } from './QuestionCard'
import { answerStreak, startStreak } from './streak'
import type { Language } from './types'

type Props = {
  language: Language
  onFinish: (score: number) => void
}

export function StreakGame({ language, onFinish }: Props) {
  const [streak, setStreak] = useState(startStreak)
  const [best] = useState(() => loadBest('streak', language))
  const { queue, choices, score, missed } = streak

  function choose(choice: string) {
    setStreak(answerStreak(streak, choice))
  }

  // No dependency list: the handler must always see the latest question.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Ignore held keys, and browser shortcuts such as Cmd+1.
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return

      if (event.key === 'Escape') {
        onFinish(score)
      } else if (event.key === 'Enter' && missed !== null) {
        event.preventDefault() // don't also click a focused button
        onFinish(score)
      } else if (['1', '2', '3', '4'].includes(event.key)) {
        choose(choices[Number(event.key) - 1])
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <Layout
      playing
      footer={
        missed === null ? (
          <>
            <span>
              <kbd>1</kbd>-<kbd>4</kbd> Choose
            </span>
            <button onClick={() => onFinish(score)}>
              <kbd>Esc</kbd> End run
            </button>
          </>
        ) : (
          <button className="next" onClick={() => onFinish(score)}>
            <kbd>Enter</kbd> See results
          </button>
        )
      }
    >
      <div className="progress">
        <span>
          <strong>{score}</strong> in a row
        </span>
        <span role="status">
          {missed === null ? `Best: ${Math.max(best, score)}` : 'Not quite'}
        </span>
      </div>
      {/* A new key per question makes React rebuild this, replaying the flash. */}
      <section key={score} className={score > 0 ? 'right' : undefined}>
        <QuestionCard
          question={queue[0]}
          language={language}
          choices={choices}
          picked={missed}
          onChoose={choose}
        />
      </section>
    </Layout>
  )
}
