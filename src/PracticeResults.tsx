import type { PracticeAnswer } from './practice'
import { getAccuracy, getMostMissedTopics } from './scoring'

export function PracticeResults({ answers }: { answers: PracticeAnswer[] }) {
  const correct = answers.filter((answer) => answer.correct).length
  const missed = getMostMissedTopics(answers)

  return (
    <>
      <h1>
        You got <strong>{correct}</strong> of {answers.length}
      </h1>
      <dl>
        <div>
          <dt>Accuracy</dt>
          <dd>{getAccuracy(answers)}%</dd>
        </div>
        <div>
          <dt>Missed most</dt>
          <dd>{missed.length === 0 ? 'Nothing' : missed.join(', ')}</dd>
        </div>
      </dl>
    </>
  )
}
