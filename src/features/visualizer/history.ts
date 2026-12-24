export type Assignments = Record<string, string>
export interface PaintHistory {
  past: Assignments[]
  present: Assignments
  future: Assignments[]
}
export type PaintAction =
  | { type: 'paint'; zone: string; color: string }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset'; colors: Assignments }
export const initialHistory = (colors: Assignments): PaintHistory => ({
  past: [],
  present: { ...colors },
  future: [],
})
export function paintReducer(state: PaintHistory, action: PaintAction): PaintHistory {
  if (action.type === 'undo') {
    const previous = state.past.at(-1)
    return previous
      ? {
          past: state.past.slice(0, -1),
          present: previous,
          future: [state.present, ...state.future],
        }
      : state
  }
  if (action.type === 'redo') {
    const next = state.future[0]
    return next
      ? {
          past: [...state.past, state.present].slice(-50),
          present: next,
          future: state.future.slice(1),
        }
      : state
  }
  if (action.type === 'reset')
    return {
      past: [...state.past, state.present].slice(-50),
      present: { ...action.colors },
      future: [],
    }
  if (!Object.hasOwn(state.present, action.zone) || state.present[action.zone] === action.color)
    return state
  return {
    past: [...state.past, state.present].slice(-50),
    present: { ...state.present, [action.zone]: action.color },
    future: [],
  }
}
