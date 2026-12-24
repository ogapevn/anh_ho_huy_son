import { createContext, useContext } from 'react'

export const MotionContext = createContext<{ ready: boolean; reducedMotion: boolean } | null>(null)
export const usePageMotion = () => useContext(MotionContext)
