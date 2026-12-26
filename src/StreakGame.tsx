import { useEffect, useState } from 'react'
import { loadBest } from './bestScore'
import { Layout } from './Layout'
import { QuestionCard } from './QuestionCard'
import { answerStreak, checkTime, QUESTION_MS, startStreak } from './streak'
import { TimeBar } from './TimeBar'
import type { Language } from './types'

type Props = {
  language: Language
  onFinish: (score: number) => void
  /** Gets the score too, so a new best isn't lost. */
  onRestart: (score: number) => void
}

export function StreakGame({ language, onFinish, onRestart }: Props) {
  const [streak, setStreak] = useState(() => startStreak(Date.now()))
  const [now, setNow] = useState(() => Date.now())
  const [best] = useState(() => loadBest('streak', language))
  const { queue, choices, score, endsAt, ended, picked } = streak
  const timeLeft = Math.min(QUESTION_MS, Math.max(0, endsAt - now))

  function choose(choice: string) {
    const time = Date.now()
    setNow(time)
    setStreak(answerStreak(streak, choice, time))
  }

  // Tick until the run ends.
  useEffect(() => {
    if (ended) return
    const timer = setInterval(() => {
      const time = Date.now()
      setNow(time)
      setStreak((current) => checkTime(current, time))
    }, 100)
    return () => clearInterval(timer)
  }, [ended])

  // No dependency list: the handler must always see the latest question.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Ignore held keys, and browser shortcuts such as Cmd+1.
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return

      if (event.key === 'Escape') {
        onFinish(score)
      } else if (event.key === 'Enter' && ended) {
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
      onRestart={() => onRestart(score)}
      footer={
        !ended ? (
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
      <div className="clock">
        <span className="streak-count">
          <strong>{score}</strong> in a row (best {Math.max(best, score)})
        </span>
        <TimeBar timeLeft={timeLeft} total={QUESTION_MS} />
        {!ended && (
          <span className="timer">{Math.ceil(timeLeft / 1000)}</span>
        )}
        <strong role="status">
          {ended === 'wrong' && 'Not quite'}
          {ended === 'time' && "Time's up"}
        </strong>
      </div>
      {/* A new key per question makes React rebuild this, replaying the flash. */}
      <section key={score} className={score > 0 ? 'right' : undefined}>
        <QuestionCard
          question={queue[0]}
          language={language}
          choices={choices}
          picked={picked}
          revealed={ended !== null}
          onChoose={choose}
        />
      </section>
    </Layout>
  )
}
