import { useCallback, useEffect, useState } from 'react'
import { loadBest, saveBest } from './bestScore'
import { getLabel, LANGUAGES, loadLanguage, saveLanguage } from './languages'
import { Layout } from './Layout'
import { loadMode, MODES, saveMode, type Mode } from './modes'
import { getNeighbor } from './options'
import { Picker } from './Picker'
import { PRACTICE_LENGTH, type PracticeAnswer } from './practice'
import { PracticeGame } from './PracticeGame'
import { PracticeResults } from './PracticeResults'
import { getScore, type Answer } from './scoring'
import { SpeedGame } from './SpeedGame'
import { SpeedResults } from './SpeedResults'
import { toggleTheme } from './theme'
import type { Language } from './types'
import './App.css'

/** What the last game left behind for the results screen. */
type Result =
  | {
      mode: 'speed'
      language: Language
      answers: Answer[]
      /** The best score before this game, to tell if it was beaten. */
      previousBest: number
    }
  | { mode: 'practice'; answers: PracticeAnswer[] }

/** The menu. Each mode runs in its own component and reports back here. */
function App() {
  const [language, setLanguage] = useState(loadLanguage)
  const [mode, setMode] = useState(loadMode)
  const [playing, setPlaying] = useState(false)
  const [result, setResult] = useState<Result | null>(null)

  function start() {
    setResult(null)
    setPlaying(true)
  }

  function changeLanguage(next: Language) {
    setLanguage(next)
    saveLanguage(next)
  }

  function changeMode(next: Mode) {
    setMode(next)
    saveMode(next)
  }

  const finishSpeed = useCallback(
    (answers: Answer[]) => {
      const previousBest = loadBest(language)
      const score = getScore(answers)
      if (score > previousBest) saveBest(language, score)
      setResult({ mode: 'speed', language, answers, previousBest })
      setPlaying(false)
    },
    [language],
  )

  function finishPractice(answers: PracticeAnswer[]) {
    setResult({ mode: 'practice', answers })
    setPlaying(false)
  }

  // Menu keys. Each game handles its own keys while it is being played.
  useEffect(() => {
    if (playing) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return

      if (event.key === 'Enter') {
        // A focused button already handles Enter by itself.
        if (!(event.target instanceof HTMLButtonElement)) start()
      } else if (event.key.toLowerCase() === 't') {
        toggleTheme()
      } else if (event.key === 'ArrowLeft') {
        changeLanguage(getNeighbor(LANGUAGES, language, -1))
      } else if (event.key === 'ArrowRight') {
        changeLanguage(getNeighbor(LANGUAGES, language, 1))
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault() // don't also scroll the page
        changeMode(getNeighbor(MODES, mode, event.key === 'ArrowUp' ? -1 : 1))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [playing, language, mode])

  if (playing && mode === 'speed') {
    return <SpeedGame language={language} onFinish={finishSpeed} />
  }

  if (playing && mode === 'practice') {
    return (
      <PracticeGame
        language={language}
        onFinish={finishPractice}
        onQuit={() => setPlaying(false)}
      />
    )
  }

  return (
    <Layout
      footer={
        <span>
          <kbd>Enter</kbd> Start
        </span>
      }
    >
      {result?.mode === 'speed' && (
        <SpeedResults
          language={result.language}
          answers={result.answers}
          previousBest={result.previousBest}
        />
      )}
      {result?.mode === 'practice' && <PracticeResults answers={result.answers} />}
      {!result && <Intro mode={mode} language={language} />}
      <Picker
        label="Mode"
        options={MODES}
        selected={mode}
        onChange={changeMode}
        keys={['↑', '↓']}
      />
      <Picker
        label="Language"
        options={LANGUAGES}
        selected={language}
        onChange={changeLanguage}
        keys={['←', '→']}
      />
      <button className="primary" onClick={start}>
        {result?.mode === mode ? 'Play again' : 'Start'}
      </button>
    </Layout>
  )
}

function Intro({ mode, language }: { mode: Mode; language: Language }) {
  if (mode === 'practice') {
    return (
      <>
        <h1>Practice reading {getLabel(language)}</h1>
        <p className="muted">
          {PRACTICE_LENGTH} questions with no clock. After each one, you see the
          right answer and move on when you're ready.
        </p>
      </>
    )
  }
  return (
    <>
      <h1>How much {getLabel(language)} can you read in 45 seconds?</h1>
      <p className="muted">
        Pick what each function does. You score its lines of code when you're
        right, and lose 3 seconds when you're wrong.
      </p>
    </>
  )
}

export default App
