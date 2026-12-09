import { useCallback, useMemo, useState } from 'react'
import { SmoothScroll } from './animations/SmoothScroll'
import { useReveals } from './animations/useReveals'
import Cursor from './components/Cursor'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Hero from './sections/Hero'
import OurStory from './sections/OurStory'
import Leadership from './sections/Leadership'
import Stay from './sections/Stay'
import Dining from './sections/Dining'
import Experiences from './sections/Experiences'
import Events from './sections/Events'
import Location from './sections/Location'
import Contact from './sections/Contact'
import Footer from './sections/Footer'
import { detectTier } from './three/quality'

function Site() {
  const tier = useMemo(() => detectTier(), [])
  const [ready, setReady] = useState(false)
  const [started, setStarted] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  useReveals(started)

  return (
    <>
      <Loader ready={ready} onDone={() => setStarted(true)} />
      <Cursor />
      <Nav visible={started} />
      <main>
        <Hero tier={tier} started={started} onReady={onReady} />
        <OurStory />
        <Leadership />
        <Stay />
        <Dining />
        <Experiences />
        <Events />
        <Location />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <SmoothScroll>
      <Site />
    </SmoothScroll>
  )
}
