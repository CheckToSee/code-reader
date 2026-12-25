/** Something to choose from on the menu, such as a language or a mode. */
export type Option<T extends string> = { id: T; label: string }

/** The option before (-1) or after (1) this one, wrapping at the ends. */
export function getNeighbor<T extends string>(
  options: Option<T>[],
  current: T,
  step: -1 | 1,
): T {
  const index = options.findIndex(({ id }) => id === current)
  return options[(index + step + options.length) % options.length].id
}
