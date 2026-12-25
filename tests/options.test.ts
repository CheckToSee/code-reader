import { expect, test } from 'bun:test'
import { getNeighbor, type Option } from '../src/options'

const options: Option<'a' | 'b' | 'c'>[] = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B' },
  { id: 'c', label: 'C' },
]

test('moves to the next and previous option', () => {
  expect(getNeighbor(options, 'a', 1)).toBe('b')
  expect(getNeighbor(options, 'b', -1)).toBe('a')
})

test('wraps around at both ends', () => {
  expect(getNeighbor(options, 'a', -1)).toBe('c')
  expect(getNeighbor(options, 'c', 1)).toBe('a')
})
