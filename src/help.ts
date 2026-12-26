const KEY = 'code-reader:help-seen'

/** Whether "How to play" has been closed before in this browser. */
export function hasSeenHelp(): boolean {
  return localStorage.getItem(KEY) !== null
}

export function markHelpSeen() {
  localStorage.setItem(KEY, 'yes')
}
