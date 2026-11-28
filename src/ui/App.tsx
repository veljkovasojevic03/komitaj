import { MotionConfig } from 'motion/react'
import { LevelScreen } from './level/LevelScreen'
import { PhoneNotice } from './PhoneNotice'
import { useRoute } from './route'
import { Home } from './screens/Home'
import { LevelSelect } from './screens/LevelSelect'
import { Sandbox } from './screens/Sandbox'

function Screen() {
  const route = useRoute()
  switch (route.name) {
    case 'home':
      return <Home />
    case 'levels':
      return <LevelSelect />
    case 'level':
      // A new key per level gives every level a fresh terminal and editor.
      return <LevelScreen key={route.id} id={route.id} />
    case 'sandbox':
      return <Sandbox />
  }
}

export function App() {
  // reducedMotion="user": with prefers-reduced-motion, movement is skipped and
  // state changes appear instantly, so the graph still shows every change.
  return (
    <MotionConfig reducedMotion="user">
      <PhoneNotice />
      <Screen />
    </MotionConfig>
  )
}
