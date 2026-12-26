type Props = {
  timeLeft: number
  /** The full time, for working out how much of the bar to fill. */
  total: number
}

/** A bar that drains as time runs out. */
export function TimeBar({ timeLeft, total }: Props) {
  return (
    <div className="time-bar">
      <div style={{ transform: `scaleX(${timeLeft / total})` }} />
    </div>
  )
}
