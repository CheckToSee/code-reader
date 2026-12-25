import type { ReactNode } from 'react'
import { toggleTheme } from './theme'

type Props = {
  playing?: boolean
  footer: ReactNode
  children: ReactNode
}

/** The frame around every screen. The theme button is hidden during a game. */
export function Layout({ playing = false, footer, children }: Props) {
  return (
    <div className="layout">
      <header>
        <span className="logo">Code Reader</span>
        {!playing && (
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            // Keep a mouse click from taking focus, so Enter still starts.
            onMouseDown={(event) => event.preventDefault()}
          >
            <kbd>T</kbd> Light / dark
          </button>
        )}
      </header>
      <main>{children}</main>
      <footer>{footer}</footer>
    </div>
  )
}
