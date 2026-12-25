import type { Option } from './options'
import type { Language } from './types'

const KEY = 'code-reader:language'

export const LANGUAGES: Option<Language>[] = [
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'go', label: 'Go' },
  { id: 'rust', label: 'Rust' },
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' },
]

export function getLabel(language: Language): string {
  return LANGUAGES.find(({ id }) => id === language)!.label
}

export function loadLanguage(): Language {
  const saved = localStorage.getItem(KEY)
  return LANGUAGES.find(({ id }) => id === saved)?.id ?? 'python'
}

export function saveLanguage(language: Language) {
  localStorage.setItem(KEY, language)
}
