import { Code } from './Code'
import type { Language, Question } from './types'

type Props = {
  question: Question
  language: Language
  choices: string[]
  /** The chosen description. Once set, the right answer is revealed. */
  picked?: string | null
  onChoose: (choice: string) => void
}

/** The code, the question and its 4 choices. Every mode uses this. */
export function QuestionCard(props: Props) {
  const { question, language, choices, picked = null, onChoose } = props

  function getMark(choice: string) {
    if (picked === null) return null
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
                aria-disabled={picked !== null}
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
