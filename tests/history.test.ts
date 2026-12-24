import { describe, expect, it } from 'vitest'
import { initialHistory, paintReducer } from '../src/features/visualizer/history'

describe('visualizer history', () => {
  it('undoes and redoes a color change without mutating previous assignments', () => {
    const original = { wall: 'MLX-101' }
    const initial = initialHistory(original)
    const painted = paintReducer(initial, { type: 'paint', zone: 'wall', color: 'MLX-402' })
    expect(original.wall).toBe('MLX-101')
    const undone = paintReducer(painted, { type: 'undo' })
    expect(undone.present.wall).toBe('MLX-101')
    expect(paintReducer(undone, { type: 'redo' }).present.wall).toBe('MLX-402')
  })
  it('clears redo after a new change and can undo reset', () => {
    const initial = initialHistory({ wall: 'a' })
    const changed = paintReducer(initial, { type: 'paint', zone: 'wall', color: 'b' })
    const undone = paintReducer(changed, { type: 'undo' })
    const newChange = paintReducer(undone, { type: 'paint', zone: 'wall', color: 'c' })
    expect(newChange.future).toHaveLength(0)
    const reset = paintReducer(newChange, { type: 'reset', colors: initial.present })
    expect(paintReducer(reset, { type: 'undo' }).present.wall).toBe('c')
  })
  it('ignores nonexistent zones and bounds memory to 50 undo entries', () => {
    const initial = initialHistory({ wall: 'a' })
    expect(paintReducer(initial, { type: 'paint', zone: 'floor', color: 'b' })).toBe(initial)
    let state = initial
    for (let i = 0; i < 100; i++)
      state = paintReducer(state, { type: 'paint', zone: 'wall', color: String(i) })
    expect(state.past).toHaveLength(50)
  })
})
