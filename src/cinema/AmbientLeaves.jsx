import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from '../animations/gsap'
import { prefersReducedMotion } from '../animations/env'
import { leaves } from '../content/cinema'

const rand = (a, b) => a + Math.random() * (b - a)

/**
 * Now and then — never constantly — a single real leaf drifts across the
 * screen while someone is scrolling. Roughly one every 20–40 seconds, never
 * during the opening, never two at once, and never while the tab is hidden.
 */
export default function AmbientLeaves({ enabled }) {
  const layer = useRef(null)

  useEffect(() => {
    if (!enabled || !leaves.length || prefersReducedMotion()) return
    let lastScroll = 0
    let busy = false
    let timer
    const onScroll = () => (lastScroll = performance.now())
    window.addEventListener('scroll', onScroll, { passive: true })

    const drift = () => {
      const el = layer.current
      const scrolling = performance.now() - lastScroll < 4000
      const pastOpening = !!document.querySelector('#story') && document.querySelector('#story').getBoundingClientRect().top < window.innerHeight
      if (!el || busy || document.hidden || !scrolling || !pastOpening) return schedule(6000, 12000)

      busy = true
      const leaf = leaves[Math.floor(Math.random() * leaves.length)]
      const near = Math.random() < 0.3 // a closer, softer leaf now and then
      const small = window.innerWidth < 768
      const size = (near ? rand(150, 230) : rand(56, 96)) * (small ? 0.7 : 1)
      const img = new Image()
      img.src = leaf.src
      img.alt = ''
      img.decoding = 'async'
      Object.assign(img.style, { position: 'absolute', left: '0', top: '0', width: `${size}px`, height: 'auto', willChange: 'transform', filter: near ? 'blur(3px) brightness(0.8)' : 'brightness(0.95)' })
      el.appendChild(img)

      const fromLeft = Math.random() < 0.5
      const w = window.innerWidth
      const h = window.innerHeight
      const startX = fromLeft ? -size : w + size * 0.2
      const endX = fromLeft ? w + size * 0.2 : -size
      const dur = near ? rand(6, 8) : rand(10, 14)
      const tl = gsap.timeline({
        onComplete: () => {
          img.remove()
          busy = false
          schedule(20000, 40000)
        },
      })
      tl.fromTo(img, { x: startX, y: rand(-0.1, 0.25) * h, rotation: rand(-60, 60), opacity: 0 }, { x: endX, y: rand(0.55, 1.05) * h, rotation: `+=${rand(-200, 200)}`, duration: dur, ease: 'none' }, 0)
      tl.to(img, { opacity: near ? 0.85 : 0.9, duration: 1.2 }, 0)
      tl.to(img, { opacity: 0, duration: 1.4 }, dur - 1.4)
      // the side-to-side sway of a falling leaf
      tl.to(img, { xPercent: fromLeft ? 120 : -120, rotationX: 50, duration: dur / 5, ease: 'sine.inOut', yoyo: true, repeat: 4 }, 0)
    }
    const schedule = (a, b) => {
      clearTimeout(timer)
      timer = setTimeout(drift, rand(a, b))
    }
    schedule(12000, 20000)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      layer.current?.replaceChildren()
    }
  }, [enabled])

  if (!leaves.length) return null
  return createPortal(<div ref={layer} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] overflow-hidden [perspective:800px]" />, document.body)
}
