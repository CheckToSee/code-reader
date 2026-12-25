import type { Option } from './options'

export type Mode = 'speed' | 'practice' | 'streak'

const KEY = 'code-reader:mode'

export const MODES: Option<Mode>[] = [
  { id: 'speed', label: 'Speed' },
  { id: 'practice', label: 'Practice' },
  { id: 'streak', label: 'Streak' },
]

export function loadMode(): Mode {
  const saved = localStorage.getItem(KEY)
  return MODES.find(({ id }) => id === saved)?.id ?? 'speed'
}

export function saveMode(mode: Mode) {
  localStorage.setItem(KEY, mode)
}
