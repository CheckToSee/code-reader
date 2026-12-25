import { getLabel } from './languages'
import type { Language } from './types'

type Props = {
  language: Language
  score: number
  /** The best streak before this run. */
  previousBest: number
}

export function StreakResults({ language, score, previousBest }: Props) {
  return (
    <>
      <h1>
        You got <strong>{score}</strong> in a row{' '}
        {score > previousBest && <span className="new-best">New best</span>}
      </h1>
      <dl>
        <div>
          <dt>Best {getLabel(language)} streak</dt>
          <dd>{Math.max(score, previousBest)}</dd>
        </div>
      </dl>
    </>
  )
}
