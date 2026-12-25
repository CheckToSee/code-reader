export type Topic = 'strings' | 'lists' | 'dicts' | 'loops' | 'recursion'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type Language =
  | 'python'
  | 'javascript'
  | 'go'
  | 'rust'
  | 'java'
  | 'cpp'

/** One question written in one language. */
export type Version = {
  /** Source code. The function is always named `f`. */
  code: string
  /** A sample call, such as "f([1, 2])". */
  call: string
  /** The result: repr() for Python, JSON for every other language. */
  answer: string
}

export type Question = {
  id: string
  topic: Topic
  difficulty: Difficulty
  /** The correct choice. */
  description: string
  /** Exactly 3 incorrect choices. */
  wrongDescriptions: string[]
  versions: Record<Language, Version>
}
