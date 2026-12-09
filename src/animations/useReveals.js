import { useEffect } from 'react'
import { gsap, ScrollTrigger, SplitText } from './gsap'
import { prefersReducedMotion } from './env'

/**
 * One reveal system for the whole site, driven by data attributes:
 *   data-split          → heading lines rise out of a mask
 *   data-reveal         → element fades and rises
 *   data-reveal-stagger → its children reveal one after another
 *   data-img-reveal     → image is uncovered from below, settling from a slight zoom
 *   data-parallax="12"  → element drifts by that % while scrolling
 *   data-draw           → SVG strokes draw themselves while scrolling
 *   data-line           → hairline grows from the centre
 */
export function useReveals(enabled) {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return
    let ctx
    let cancelled = false
    document.fonts.ready.then(() => {
      if (cancelled) return
      ctx = gsap.context(() => {
        const start = 'top 86%'

        gsap.utils.toArray('[data-split]').forEach((el) => {
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'split-line',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 115,
                duration: 1.35,
                ease: 'expo.out',
                stagger: 0.09,
                scrollTrigger: { trigger: el, start, once: true },
              }),
          })
        })

        gsap.utils.toArray('[data-reveal]').forEach((el) => {
          gsap.from(el, {
            y: 36,
            autoAlpha: 0,
            duration: 1.2,
            ease: 'power3.out',
            delay: parseFloat(el.dataset.delay || 0),
            scrollTrigger: { trigger: el, start, once: true },
          })
        })

        gsap.utils.toArray('[data-reveal-stagger]').forEach((el) => {
          gsap.from(el.children, {
            y: 30,
            autoAlpha: 0,
            duration: 1.1,
            stagger: 0.1,
            scrollTrigger: { trigger: el, start, once: true },
          })
        })

        gsap.utils.toArray('[data-img-reveal]').forEach((el) => {
          const img = el.querySelector('img')
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%', once: true } })
          tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' })
          if (img) tl.from(img, { scale: 1.28, duration: 2.2, ease: 'expo.out' }, 0.15)
        })

        gsap.utils.toArray('[data-parallax]').forEach((el) => {
          const amount = parseFloat(el.dataset.parallax || 10)
          gsap.fromTo(
            el,
            { yPercent: -amount },
            {
              yPercent: amount,
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })

        gsap.utils.toArray('[data-draw]').forEach((svg) => {
          const paths = svg.querySelectorAll('path, line, circle, polyline')
          paths.forEach((p) => {
            const len = p.getTotalLength ? p.getTotalLength() : 1000
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
          })
          gsap.to(paths, {
            strokeDashoffset: 0,
            ease: 'none',
            stagger: 0.04,
            scrollTrigger: { trigger: svg, start: 'top 85%', end: 'bottom 45%', scrub: 1 },
          })
        })

        gsap.utils.toArray('[data-line]').forEach((el) => {
          gsap.from(el, {
            scaleX: 0,
            duration: 1.6,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: el, start, once: true },
          })
        })

        ScrollTrigger.refresh()
      })
    })
    return () => {
      cancelled = true
      ctx?.revert()
    }
  }, [enabled])
}
