import { createContext, useContext, useEffect, useMemo, useRef } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'
import { prefersReducedMotion } from './env'

const ScrollContext = createContext(null)

/**
 * Smooth scrolling (Lenis) kept in sync with GSAP ScrollTrigger.
 * Touch devices keep their native scrolling; reduced-motion visitors
 * get plain browser scrolling.
 */
export function SmoothScroll({ children }) {
  const lenisRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true, syncTouch: false })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  const api = useMemo(
    () => ({
      scrollTo(target, opts = {}) {
        const el = typeof target === 'string' ? document.querySelector(target) : target
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el ?? target, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts })
        } else if (el?.scrollIntoView) {
          el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
        } else if (typeof target === 'number') {
          window.scrollTo({ top: target })
        }
      },
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
    }),
    [],
  )

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>
}

export const useSmoothScroll = () => useContext(ScrollContext)
