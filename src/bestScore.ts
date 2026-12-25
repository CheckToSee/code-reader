import type { Language } from './types'

// "normal" is the mode. Hard mode will get its own key.
const KEY = 'code-reader:best:normal'

function getKey(language: Language): string {
  // Python came first and was saved without a language. Keeping its key means
  // nobody loses their best score.
  return language === 'python' ? KEY : `${KEY}:${language}`
}

export function loadBest(language: Language): number {
  // Nothing saved, or something that isn't a number, counts as 0.
  return Number(localStorage.getItem(getKey(language))) || 0
}

export function saveBest(language: Language, score: number) {
  localStorage.setItem(getKey(language), String(score))
}
