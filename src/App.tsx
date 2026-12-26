import { useCallback, useEffect, useState } from 'react'
import { updateBest } from './bestScore'
import { hasSeenHelp, markHelpSeen } from './help'
import { HowToPlay } from './HowToPlay'
import { getLabel, LANGUAGES, loadLanguage, saveLanguage } from './languages'
import { Layout } from './Layout'
import { loadMode, MODES, saveMode, type Mode } from './modes'
import { getNeighbor } from './options'
import { Picker } from './Picker'
import { PRACTICE_LENGTH, type PracticeAnswer } from './practice'
import { PracticeGame } from './PracticeGame'
import { PracticeResults } from './PracticeResults'
import { ROUND_MS } from './round'
import { getScore, type Answer } from './scoring'
import { SpeedGame } from './SpeedGame'
import { SpeedResults } from './SpeedResults'
import { QUESTION_MS } from './streak'
import { StreakGame } from './StreakGame'
import { StreakResults } from './StreakResults'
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
  | { mode: 'streak'; language: Language; score: number; previousBest: number }

/** The menu. Each mode runs in its own component and reports back here. */
function App() {
  const [language, setLanguage] = useState(loadLanguage)
  const [mode, setMode] = useState(loadMode)
  const [playing, setPlaying] = useState(false)
  // Used as each game's key: a new number makes React start a fresh game.
  const [gameNumber, setGameNumber] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  // Opens by itself on the first visit.
  const [helpOpen, setHelpOpen] = useState(() => !hasSeenHelp())

  function start() {
    setResult(null)
    setPlaying(true)
  }

  const exit = useCallback(() => setPlaying(false), [])

  const restart = useCallback(() => setGameNumber((n) => n + 1), [])

  function restartStreak(score: number) {
    updateBest('streak', language, score)
    restart()
  }

  function changeLanguage(next: Language) {
    setLanguage(next)
    saveLanguage(next)
  }

  function changeMode(next: Mode) {
    setMode(next)
    saveMode(next)
  }

  const closeHelp = useCallback(() => {
    markHelpSeen()
    setHelpOpen(false)
  }, [])

  const finishSpeed = useCallback(
    (answers: Answer[]) => {
      const previousBest = updateBest('speed', language, getScore(answers))
      setResult({ mode: 'speed', language, answers, previousBest })
      setPlaying(false)
    },
    [language],
  )

  function finishPractice(answers: PracticeAnswer[]) {
    setResult({ mode: 'practice', answers })
    setPlaying(false)
  }

  function finishStreak(score: number) {
    const previousBest = updateBest('streak', language, score)
    setResult({ mode: 'streak', language, score, previousBest })
    setPlaying(false)
  }

  // Menu keys. The games and the help popup handle their own.
  useEffect(() => {
    if (playing || helpOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return

      if (event.key === 'Enter') {
        // A focused button already handles Enter by itself.
        if (!(event.target instanceof HTMLButtonElement)) start()
      } else if (event.key.toLowerCase() === 't') {
        toggleTheme()
      } else if (event.key.toLowerCase() === 'h') {
        setHelpOpen(true)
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
  }, [playing, helpOpen, language, mode])

  if (playing && mode === 'speed') {
    return (
      <SpeedGame
        key={gameNumber}
        language={language}
        onFinish={finishSpeed}
        onRestart={restart}
        onExit={exit}
      />
    )
  }

  if (playing && mode === 'practice') {
    return (
      <PracticeGame
        key={gameNumber}
        language={language}
        onFinish={finishPractice}
        onRestart={restart}
        onExit={exit}
      />
    )
  }

  if (playing && mode === 'streak') {
    return (
      <StreakGame
        key={gameNumber}
        language={language}
        onFinish={finishStreak}
        onRestart={restartStreak}
      />
    )
  }

  return (
    <Layout
      onHelp={() => setHelpOpen(true)}
      footer={
        <span>
          <kbd>Enter</kbd> Start
        </span>
      }
    >
      {helpOpen && <HowToPlay onClose={closeHelp} />}
      {result?.mode === 'speed' && (
        <SpeedResults
          language={result.language}
          answers={result.answers}
          previousBest={result.previousBest}
        />
      )}
      {result?.mode === 'practice' && <PracticeResults answers={result.answers} />}
      {result?.mode === 'streak' && (
        <StreakResults
          language={result.language}
          score={result.score}
          previousBest={result.previousBest}
        />
      )}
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
  if (mode === 'streak') {
    return (
      <>
        <h1>How many {getLabel(language)} functions can you get in a row?</h1>
        <p className="muted">
          You get {QUESTION_MS / 1000} seconds for each one. A wrong answer or
          running out of time ends the run.
        </p>
      </>
    )
  }
  return (
    <>
      <h1>
        How much {getLabel(language)} can you read in {ROUND_MS / 1000} seconds?
      </h1>
      <p className="muted">
        Pick what each function does. You score its lines of code when you're
        right, and lose 3 seconds when you're wrong.
      </p>
    </>
  )
}

export default App
