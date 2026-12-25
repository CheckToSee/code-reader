// index.html sets the starting theme before the page is drawn, so there is no
// flash of the wrong colors. It uses the same storage key.
const KEY = 'code-reader:theme'

export function toggleTheme() {
  const root = document.documentElement
  const next = root.dataset.theme === 'light' ? 'dark' : 'light'
  root.dataset.theme = next
  localStorage.setItem(KEY, next)
}
