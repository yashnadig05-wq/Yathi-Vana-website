import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsap'
import { brand } from '../content/site'

/**
 * Opening screen: the approved logo on Heritage Ivory with a brass progress
 * line. It waits for the fonts and the first scene (`ready`), then lifts away.
 */
export default function Loader({ ready, onDone }) {
  const root = useRef(null)
  const bar = useRef(null)
  const logo = useRef(null)
  const started = useRef(performance.now())
  const finished = useRef(false)

  useEffect(() => {
    document.documentElement.classList.add('is-loading')
    gsap.fromTo(logo.current, { autoAlpha: 0, y: 14, filter: 'blur(6px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.4, ease: 'power2.out' })
    gsap.to(bar.current, { scaleX: 0.7, duration: 2.4, ease: 'power2.out' })
    // Never keep a visitor waiting for too long.
    const safety = setTimeout(() => finish(), 7000)
    return () => clearTimeout(safety)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!ready) return
    const wait = Math.max(0, 1500 - (performance.now() - started.current))
    const t = setTimeout(finish, wait)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  function finish() {
    if (finished.current) return
    finished.current = true
    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.classList.remove('is-loading')
        onDone?.()
      },
    })
    tl.to(bar.current, { scaleX: 1, duration: 0.5, ease: 'power2.inOut' })
      .to(logo.current, { autoAlpha: 0, y: -12, duration: 0.6, ease: 'power2.in' }, '+=0.1')
      .to(root.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' }, '-=0.15')
  }

  return (
    <div
      ref={root}
      role="status"
      aria-label="Loading YATHI VANA"
      className="grain fixed inset-0 z-[150] flex flex-col items-center justify-center bg-ivory"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      <img ref={logo} src={brand.logoSmall} alt={brand.logoAlt} className="invisible w-[min(64vw,340px)] opacity-0" />
      <div className="mt-12 h-px w-[min(50vw,220px)] bg-sandstone/40">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-brass" />
      </div>
    </div>
  )
}
