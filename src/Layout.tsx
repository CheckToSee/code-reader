import { useEffect, type ReactNode } from 'react'
import { toggleTheme } from './theme'

type Props = {
  /** Starts the game over. Only a game being played has it. */
  onRestart?: () => void
  /** Leaves the game. Only a game being played has it. */
  onExit?: () => void
  /** Opens "How to play". Only the menu has it. */
  onHelp?: () => void
  footer: ReactNode
  children: ReactNode
}

/** The frame around every screen. During a game, the header offers restart and exit instead. */
export function Layout({ onRestart, onExit, onHelp, footer, children }: Props) {
  useEffect(() => {
    if (!onRestart && !onExit) return
    function onKeyDown(event: KeyboardEvent) {
      // Leave browser shortcuts alone. Shift+Tab still moves between buttons.
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      if (event.key === 'Tab') {
        event.preventDefault() // don't also move to the next button
        if (!event.repeat) onRestart?.()
      } else if (event.key === 'Escape' && !event.repeat) {
        onExit?.()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onRestart, onExit])

  return (
    <div className="layout">
      <header>
        <span className="logo">Code Reader</span>
        {/* Keep a mouse click from taking focus, so Enter still starts. */}
        <div
          className="header-buttons"
          onMouseDown={(event) => event.preventDefault()}
        >
          {onRestart ? (
            <>
              <button onClick={onRestart}>
                <kbd>Tab</kbd> Restart
              </button>
              <button onClick={onExit}>
                <kbd>Esc</kbd> Exit
              </button>
            </>
          ) : (
            <>
              <button onClick={onHelp}>
                <kbd>H</kbd> <Lightbulb /> How to play
              </button>
              <button onClick={toggleTheme}>
                <kbd>T</kbd> Light / dark
              </button>
            </>
          )}
        </div>
      </header>
      <main>{children}</main>
      <footer>{footer}</footer>
    </div>
  )
}

function Lightbulb() {
  return (
    <svg className="lightbulb" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-1 1.2-1 2V18h-5v-1.5c0-.8-.4-1.5-1-2z" />
    </svg>
  )
}
