import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { LevelScreen } from './level/LevelScreen'
import { PhoneNotice } from './PhoneNotice'
import { useRoute } from './route'
import { Home } from './screens/Home'
import { LevelSelect } from './screens/LevelSelect'
import { ReferencePage } from './screens/ReferencePage'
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
      return <Sandbox key={route.example ?? ''} example={route.example} />
    case 'reference':
      return <ReferencePage />
  }
}

export function App() {
  // reducedMotion="user": with prefers-reduced-motion, movement is skipped and
  // state changes appear instantly, so the graph still shows every change.
  return (
    // LazyMotion with `m` components ships only the animation features the map
    // uses (no drag or layout animations); `strict` flags any full `motion.*`.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <PhoneNotice />
        <Screen />
      </MotionConfig>
    </LazyMotion>
  )
}
