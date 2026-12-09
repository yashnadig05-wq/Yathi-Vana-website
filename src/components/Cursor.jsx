import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsap'
import { hasFinePointer, prefersReducedMotion } from '../animations/env'

/**
 * A soft brass cursor: a precise dot plus a trailing ring that grows over
 * links and buttons. Elements with data-cursor="Label" show that label.
 * Only active on mouse/trackpad devices — touch devices keep native behaviour.
 */
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const label = useRef(null)

  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return
    document.documentElement.classList.add('has-custom-cursor')
    const xDot = gsap.quickTo(dot.current, 'x', { duration: 0.08, ease: 'power3' })
    const yDot = gsap.quickTo(dot.current, 'y', { duration: 0.08, ease: 'power3' })
    const xRing = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3' })
    const yRing = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3' })
    let shown = false

    const move = (e) => {
      if (!shown) {
        shown = true
        gsap.to([dot.current, ring.current], { autoAlpha: 1, duration: 0.4 })
      }
      xDot(e.clientX); yDot(e.clientY); xRing(e.clientX); yRing(e.clientY)
    }
    const over = (e) => {
      const t = e.target.closest('a, button, [data-cursor], input, select, textarea, label')
      const text = t?.dataset?.cursor || ''
      const isField = t && /INPUT|SELECT|TEXTAREA/.test(t.tagName)
      gsap.to(ring.current, {
        scale: t ? (text ? 2.6 : isField ? 0.6 : 1.7) : 1,
        backgroundColor: text ? 'rgba(179,149,97,0.92)' : 'rgba(179,149,97,0)',
        borderColor: t ? 'rgba(179,149,97,0.9)' : 'rgba(179,149,97,0.55)',
        duration: 0.45,
        ease: 'power3.out',
      })
      gsap.to(dot.current, { scale: t ? 0 : 1, duration: 0.3 })
      label.current.textContent = text
      gsap.to(label.current, { autoAlpha: text ? 1 : 0, duration: 0.3 })
    }
    const leave = () => gsap.to([dot.current, ring.current], { autoAlpha: 0, duration: 0.3, onComplete: () => (shown = false) })
    const down = () => gsap.to(ring.current, { scale: '-=0.25', duration: 0.15, yoyo: true, repeat: 1 })

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', down, { passive: true })
    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', down)
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]">
      <div ref={ring} className="invisible fixed top-0 left-0 -mt-5 -ml-5 flex h-10 w-10 items-center justify-center rounded-full border border-brass/55 opacity-0">
        <span ref={label} className="eyebrow invisible scale-[0.38] whitespace-nowrap text-ivory opacity-0" />
      </div>
      <div ref={dot} className="invisible fixed top-0 left-0 -mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-brass opacity-0" />
    </div>
  )
}
