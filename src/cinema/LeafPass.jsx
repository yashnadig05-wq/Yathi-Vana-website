import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { gsap, useGSAP } from '../animations/gsap'
import { leaves } from '../content/cinema'

/*
 * Three different flight paths, so no two transitions feel alike.
 * Positions are in viewport units; the leaf is out of focus when far, sharp in
 * the middle distance, and soft again as it passes the lens.
 */
const PATHS = [
  // rises from the lower left, turning slowly
  { from: { x: '-46vw', y: '38vh', rotation: -70, rotationY: 40, scale: 0.12 }, mid: { x: '-8vw', y: '6vh', rotation: -24, rotationY: 12, scale: 1.1 }, cover: { x: '4vw', y: '-2vh', rotation: 8, scale: 9 }, out: { x: '40vw', y: '-30vh', rotation: 30, scale: 16 } },
  // drops in from the upper right
  { from: { x: '44vw', y: '-40vh', rotation: 120, rotationY: -40, scale: 0.12 }, mid: { x: '10vw', y: '-6vh', rotation: 160, rotationY: -10, scale: 1.1 }, cover: { x: '-2vw', y: '4vh', rotation: 186, scale: 9 }, out: { x: '-42vw', y: '36vh', rotation: 210, scale: 16 } },
  // a slow spiral straight towards the lens
  { from: { x: '6vw', y: '30vh', rotation: 10, rotationY: 60, scale: 0.08 }, mid: { x: '-4vw', y: '8vh', rotation: 90, rotationY: 20, scale: 0.9 }, cover: { x: '0vw', y: '0vh', rotation: 150, scale: 9 }, out: { x: '6vw', y: '-6vh', rotation: 190, scale: 18 } },
]

/**
 * A leaf drifts towards the camera, fills the screen as the next chapter
 * arrives behind it, then passes the lens — revealing the new scene.
 * The moment the screen is fully covered matches the chapter's top reaching
 * the top of the viewport, so the change of scene is never seen.
 * Without leaf photographs it becomes a soft forest-green pass.
 */
export default function LeafPass({ targetId, variant = 0 }) {
  const layer = useRef(null)
  const leaf = leaves.length ? leaves[variant % leaves.length] : null
  const path = PATHS[variant % PATHS.length]

  useGSAP(
    () => {
      // Looked up by id: this runs before the chapter's own ref is attached.
      const el = document.getElementById(targetId)
      if (!el) return
      const q = gsap.utils.selector(layer)
      // start: 'top 92%' → end: 'top -28%'  ⇒ covered at (0.92 / 1.20) ≈ 0.77
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top 92%', end: 'top -28%', scrub: 0.5 },
      })
      tl.set(layer.current, { autoAlpha: 1 }, 0)
      if (leaf) {
        const img = q('[data-leaf]')
        tl.fromTo(img, { ...path.from, filter: 'blur(3px) brightness(0.9)' }, { ...path.mid, filter: 'blur(0px) brightness(1)', duration: 0.45, ease: 'sine.inOut' }, 0)
        tl.to(img, { ...path.cover, rotationY: 0, filter: 'blur(1.6px) brightness(0.55)', duration: 0.32, ease: 'power2.in' }, 0.45)
        tl.to(img, { ...path.out, filter: 'blur(3px) brightness(0.4)', autoAlpha: 0, duration: 0.23, ease: 'power1.out' }, 0.77)
      }
      // The out-of-focus green of a leaf right against the lens.
      tl.fromTo(q('[data-veil]'), { opacity: 0 }, { opacity: 1, duration: leaf ? 0.1 : 0.22, ease: 'power1.in' }, leaf ? 0.67 : 0.55)
      tl.to(q('[data-veil]'), { opacity: 0, duration: 0.16, ease: 'power1.out' }, 0.79)
      tl.set(layer.current, { autoAlpha: 0 }, 1)
    },
    { dependencies: [leaf, variant, targetId] },
  )

  return createPortal(
    <div ref={layer} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[80] overflow-hidden opacity-0 [perspective:900px]">
      <div data-veil className="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_45%,#2b4a2c_0%,#1a3322_45%,#0e211c_100%)] opacity-0" />
      {leaf && (
        <img
          data-leaf
          src={leaf.src}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute top-1/2 left-1/2 -mt-[24vmax] -ml-[16vmax] h-[48vmax] w-[32vmax] object-contain will-change-transform"
        />
      )}
    </div>,
    document.body,
  )
}
