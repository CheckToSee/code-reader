import { getLabel } from './languages'
import { ROUND_MS } from './round'
import {
  getAccuracy,
  getLinesPerMinute,
  getScore,
  getSlowestTopic,
  type Answer,
} from './scoring'
import type { Language } from './types'

type Props = {
  language: Language
  answers: Answer[]
  /** The best score before this round. */
  previousBest: number
}

export function SpeedResults({ language, answers, previousBest }: Props) {
  const score = getScore(answers)
  const accuracy = getAccuracy(answers)
  const correct = answers.filter((answer) => answer.correct).length

  return (
    <>
      <h1>
        You read <strong>{score}</strong> {score === 1 ? 'line' : 'lines'}{' '}
        {score > previousBest && <span className="new-best">New best</span>}
      </h1>
      <dl>
        <div>
          <dt>Lines per minute</dt>
          <dd>{getLinesPerMinute(score, ROUND_MS)}</dd>
        </div>
        <div>
          <dt>Accuracy</dt>
          <dd>
            {accuracy === null
              ? '–'
              : `${accuracy}% (${correct} of ${answers.length})`}
          </dd>
        </div>
        <div>
          <dt>Slowest topic</dt>
          <dd>{getSlowestTopic(answers) ?? '–'}</dd>
        </div>
        <div>
          <dt>Best {getLabel(language)} score</dt>
          <dd>{Math.max(score, previousBest)} lines</dd>
        </div>
      </dl>
    </>
  )
}
