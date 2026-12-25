import type { Language } from './types'

/** The modes that keep a best score. Practice doesn't. */
type ScoredMode = 'speed' | 'streak'

function getKey(mode: ScoredMode, language: Language): string {
  if (mode === 'streak') return `code-reader:best:streak:${language}`
  // Speed came first, when it was called "normal" and only had Python. Keeping
  // those keys means nobody loses their best score.
  const key = 'code-reader:best:normal'
  return language === 'python' ? key : `${key}:${language}`
}

export function loadBest(mode: ScoredMode, language: Language): number {
  // Nothing saved, or something that isn't a number, counts as 0.
  return Number(localStorage.getItem(getKey(mode, language))) || 0
}

/** Save the score if it is a new best, and return the best before it. */
export function updateBest(
  mode: ScoredMode,
  language: Language,
  score: number,
): number {
  const previousBest = loadBest(mode, language)
  if (score > previousBest) {
    localStorage.setItem(getKey(mode, language), String(score))
  }
  return previousBest
}
