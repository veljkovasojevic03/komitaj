import { MotionConfig } from 'motion/react'
import { Playground } from './Playground'

export function App() {
  // reducedMotion="user": with prefers-reduced-motion, movement is skipped and
  // state changes appear instantly, so the graph still shows every change.
  return (
    <MotionConfig reducedMotion="user">
      <Playground />
    </MotionConfig>
  )
}
