import { useEffect, useRef } from 'react'
import { PRACTICE_LENGTH } from './practice'
import { PENALTY_MS, ROUND_MS } from './round'
import { QUESTION_MS } from './streak'

/** Keys that don't close the popup: Tab moves focus, the rest do nothing alone. */
const IGNORED_KEYS = ['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock']

/** The help popup. The X, a click outside, or any key closes it. */
export function HowToPlay({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  // A modal dialog keeps focus inside and dims the page behind it.
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Ignore held keys, and browser shortcuts such as Cmd+R.
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (IGNORED_KEYS.includes(event.key)) return
      event.preventDefault()
      onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <dialog
      ref={dialog}
      className="help"
      aria-labelledby="help-title"
      onCancel={onClose}
      // The content fills the dialog, so only the area outside hits it directly.
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className="help-content">
        <button className="help-close" aria-label="Close" onClick={onClose}>
          ✕
        </button>
        <h2 id="help-title">How to play</h2>
        <p>Read a short function, then pick what it does.</p>
        <dl>
          <div>
            <dt>Speed</dt>
            <dd>
              Read as much as you can in {ROUND_MS / 1000} seconds. A right answer
              scores its lines of code. A wrong one costs {PENALTY_MS / 1000}{' '}
              seconds.
            </dd>
          </div>
          <div>
            <dt>Practice</dt>
            <dd>
              {PRACTICE_LENGTH} questions with no clock. You see the right answer
              after each one.
            </dd>
          </div>
          <div>
            <dt>Streak</dt>
            <dd>
              {QUESTION_MS / 1000} seconds for each question. One wrong answer, or
              running out of time, ends the run.
            </dd>
          </div>
        </dl>
        <ul>
          <li>
            <kbd>1</kbd>-<kbd>4</kbd> Choose
          </li>
          <li>
            <kbd>Enter</kbd> Start or continue
          </li>
          <li>
            <kbd>↑</kbd> <kbd>↓</kbd> Mode
          </li>
          <li>
            <kbd>←</kbd> <kbd>→</kbd> Language
          </li>
          <li>
            <kbd>Tab</kbd> Restart during a game
          </li>
          <li>
            <kbd>Esc</kbd> Leave Practice or Streak
          </li>
          <li>
            <kbd>H</kbd> Show this again
          </li>
        </ul>
        <p className="help-hint">Press any key to close</p>
      </div>
    </dialog>
  )
}
