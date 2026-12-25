import type { Option } from './options'

type Props<T extends string> = {
  label: string
  options: Option<T>[]
  selected: T
  onChange: (id: T) => void
  /** The two keys that move the selection back and forward. */
  keys: [string, string]
}

/** A row of buttons for choosing one option. */
export function Picker<T extends string>(props: Props<T>) {
  const { label, options, selected, onChange, keys } = props
  return (
    <div className="picker" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          aria-pressed={option.id === selected}
          onClick={() => onChange(option.id)}
          // Keep a mouse click from taking focus, so Enter still starts.
          onMouseDown={(event) => event.preventDefault()}
        >
          {option.label}
        </button>
      ))}
      <span className="picker-hint">
        <kbd>{keys[0]}</kbd> <kbd>{keys[1]}</kbd>
      </span>
    </div>
  )
}
