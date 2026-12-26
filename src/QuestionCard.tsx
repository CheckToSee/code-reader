import { Code } from './Code'
import type { Language, Question } from './types'

type Props = {
  question: Question
  language: Language
  choices: string[]
  /** The chosen description, if there is one. */
  picked?: string | null
  /** Whether to show the right answer. */
  revealed?: boolean
  onChoose: (choice: string) => void
}

/** The code, the question and its 4 choices. Every mode uses this. */
export function QuestionCard(props: Props) {
  const { question, language, choices, onChoose } = props
  const { picked = null, revealed = false } = props

  function getMark(choice: string) {
    if (!revealed) return null
    if (choice === question.description) return 'correct'
    return choice === picked ? 'incorrect' : 'faded'
  }

  return (
    <>
      <Code code={question.versions[language].code} language={language} />
      <h2>What does this function do?</h2>
      <ol>
        {choices.map((choice, index) => {
          const mark = getMark(choice)
          return (
            <li key={choice}>
              <button
                className={mark ?? undefined}
                aria-disabled={revealed}
                onClick={() => onChoose(choice)}
              >
                <kbd>
                  {mark === 'correct' ? '✓' : mark === 'incorrect' ? '✗' : index + 1}
                </kbd>{' '}
                {choice}
              </button>
            </li>
          )
        })}
      </ol>
    </>
  )
}
