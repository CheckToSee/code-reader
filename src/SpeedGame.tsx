import { useEffect, useState } from 'react'
import { Layout } from './Layout'
import { QuestionCard } from './QuestionCard'
import { answerQuestion, ROUND_MS, startRound } from './round'
import type { Answer } from './scoring'
import { TimeBar } from './TimeBar'
import type { Language } from './types'

type Props = {
  language: Language
  onFinish: (answers: Answer[]) => void
  onRestart: () => void
  onExit: () => void
}

export function SpeedGame({ language, onFinish, onRestart, onExit }: Props) {
  const [round, setRound] = useState(() => startRound(language, Date.now()))
  const [now, setNow] = useState(() => Date.now())
  const timeLeft = Math.min(ROUND_MS, Math.max(0, round.endsAt - now))
  const finished = timeLeft === 0

  function choose(choice: string) {
    const time = Date.now()
    setNow(time)
    // The clock may have run out since the last tick.
    if (time < round.endsAt) setRound(answerQuestion(round, choice, time))
  }

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (finished) onFinish(round.answers)
  }, [finished, onFinish, round.answers])

  // No dependency list: the handler must always see the latest round.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Ignore held keys, and browser shortcuts such as Cmd+1.
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (['1', '2', '3', '4'].includes(event.key)) {
        choose(round.choices[Number(event.key) - 1])
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const lastAnswer = round.answers.at(-1)
  const flash = lastAnswer && (lastAnswer.correct ? 'right' : 'wrong')

  return (
    <Layout
      onRestart={onRestart}
      onExit={onExit}
      footer={
        <span>
          <kbd>1</kbd>-<kbd>4</kbd> Choose
        </span>
      }
    >
      <div className="clock">
        <TimeBar timeLeft={timeLeft} total={ROUND_MS} />
        <span className="timer">{Math.ceil(timeLeft / 1000)}</span>
      </div>
      {/* A new key per question makes React rebuild this, replaying the flash. */}
      <section key={round.answers.length} className={flash}>
        <QuestionCard
          question={round.queue[0]}
          language={language}
          choices={round.choices}
          onChoose={choose}
        />
      </section>
    </Layout>
  )
}
