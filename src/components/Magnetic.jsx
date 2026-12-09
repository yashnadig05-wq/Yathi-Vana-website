import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsap'
import { hasFinePointer, prefersReducedMotion } from '../animations/env'

/** Wraps any element so it is gently pulled toward the cursor. */
export default function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !hasFinePointer() || prefersReducedMotion()) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * strength)
      yTo((e.clientY - (r.top + r.height / 2)) * strength)
    }
    const reset = () => { xTo(0); yTo(0) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', reset)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', reset)
    }
  }, [strength])
  return (
    <span ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  )
}

/** The signature pill button used across the site. */
export function LuxeButton({ as: Tag = 'button', children, tone = 'brass', className = '', icon, ...props }) {
  const tones = {
    brass: 'bg-brass text-ivory hover:bg-forest',
    forest: 'bg-forest text-ivory hover:bg-brass',
    ivory: 'bg-ivory text-forest hover:bg-brass hover:text-ivory',
    outline: 'border border-current bg-transparent hover:bg-brass hover:border-brass hover:text-ivory',
  }
  return (
    <Magnetic>
      <Tag
        className={`group relative inline-flex items-center gap-3 overflow-hidden whitespace-nowrap rounded-full px-7 py-4 text-[0.7rem] font-semibold tracking-[0.28em] uppercase transition-colors duration-500 ease-[var(--ease-luxe)] disabled:cursor-not-allowed disabled:opacity-60 ${tones[tone]} ${className}`}
        {...props}
      >
        <span className="relative">{children}</span>
        {icon && <span className="relative transition-transform duration-500 ease-[var(--ease-luxe)] group-hover:translate-x-1">{icon}</span>}
      </Tag>
    </Magnetic>
  )
}
