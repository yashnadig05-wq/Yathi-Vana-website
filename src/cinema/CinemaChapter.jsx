import { useRef } from 'react'
import { gsap, useGSAP } from '../animations/gsap'
import { prefersReducedMotion } from '../animations/env'
import { brand } from '../content/site'
import LeafPass from './LeafPass'
import PlateMedia from './PlateMedia'

/*
 * Camera moves, written as three key poses of the picture:
 *   from → as the chapter arrives (pulled in close, the "zoom-out" reveal)
 *   mid  → when the chapter fills the screen
 *   to   → as the chapter leaves
 * Scale never drops below the amount needed to cover any sideways drift.
 */
const MOVES = {
  drift: { from: { scale: 1.32, xPercent: 2 }, mid: { scale: 1.08, xPercent: 0 }, to: { scale: 1.16, xPercent: -3 } },
  dolly: { from: { scale: 1.3, xPercent: 4 }, mid: { scale: 1.12, xPercent: 2 }, to: { scale: 1.08, xPercent: -3 } },
  tilt: { from: { scale: 1.3, yPercent: -4 }, mid: { scale: 1.1, yPercent: -2 }, to: { scale: 1.14, yPercent: 3 } },
  aerial: { from: { scale: 1.9 }, mid: { scale: 1.4 }, to: { scale: 1 } },
}

const HEIGHT = { default: 230, aerial: 320 } // in svh — how long the chapter lasts while scrolling

/**
 * One full-screen chapter of the film that runs through the site.
 * Renders nothing when its media has not been provided yet.
 */
export default function CinemaChapter({ chapter }) {
  if (!chapter?.media) return null
  return <Chapter chapter={chapter} />
}

function Chapter({ chapter }) {
  const root = useRef(null)
  const reduced = prefersReducedMotion()
  const finale = chapter.move === 'aerial'
  const height = finale ? HEIGHT.aerial : HEIGHT.default

  useGSAP(
    () => {
      if (reduced) return
      const q = gsap.utils.selector(root)
      const move = MOVES[chapter.move] ?? MOVES.drift
      const arrive = 100 / height // share of the scroll spent arriving
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.8,
          // The finale turns to ivory, so the navigation switches to its light style.
          onUpdate: finale ? (self) => (root.current.dataset.navTheme = self.progress > 0.72 ? 'light' : 'dark') : undefined,
        },
      })
      tl.set({}, {}, 1) // length 1 → positions read as scroll progress

      const media = q('[data-media]')
      tl.fromTo(media, { ...move.from, filter: 'blur(6px)' }, { ...move.mid, filter: 'blur(0px)', duration: arrive, ease: 'power1.out' }, 0)
      tl.to(media, { ...move.to, duration: 1 - arrive }, arrive)

      const words = q('[data-title] > *')
      tl.fromTo(words, { autoAlpha: 0, y: 36, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', stagger: 0.025, duration: 0.08 }, arrive + 0.04)
      tl.fromTo(q('[data-caption]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, arrive)

      if (!finale) {
        tl.to(words, { autoAlpha: 0, y: -30, filter: 'blur(8px)', stagger: 0.02, duration: 0.07 }, 0.86)
        tl.to(q('[data-shade]'), { opacity: 0.55, duration: 0.1 }, 0.9) // hands over to what follows
        return
      }

      // The Destination: the aerial pulls back, the picture settles into a
      // framed window on ivory, and the brand appears — leading into the footer.
      tl.to(words, { autoAlpha: 0, y: -24, filter: 'blur(8px)', stagger: 0.02, duration: 0.06 }, 0.58)
      tl.to(q('[data-caption]'), { autoAlpha: 0, duration: 0.04 }, 0.6)
      const small = window.matchMedia('(max-width: 767px)').matches
      tl.fromTo(
        q('[data-frame]'),
        { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
        { clipPath: small ? 'inset(14% 6% 44% 6% round 3px)' : 'inset(11% 12% 36% 12% round 3px)', duration: 0.24, ease: 'power2.inOut' },
        0.62,
      )
      tl.fromTo(q('[data-brand]'), { autoAlpha: 0, y: 30, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.1 }, 0.8)
    },
    { scope: root, dependencies: [reduced, height] },
  )

  return (
    <section
      id={chapter.id}
      ref={root}
      aria-label={`${chapter.title} — ${chapter.line}`}
      data-nav-theme={finale && reduced ? 'light' : 'dark'}
      className={`relative ${finale ? 'bg-ivory' : 'bg-forest-ink'}`}
      style={{ height: reduced ? 'auto' : `${height}svh` }}
    >
      <div className={`${reduced ? 'relative' : 'sticky top-0'} h-svh min-h-[520px] w-full overflow-hidden`}>
        <div
          data-frame
          className={`absolute overflow-hidden bg-forest-ink ${
            finale && reduced ? 'inset-x-[6%] top-[14%] bottom-[44%] rounded-[3px] md:inset-x-[12%] md:top-[11%] md:bottom-[36%]' : 'inset-0'
          }`}
        >
          <div data-media className="absolute inset-0 will-change-transform">
            <PlateMedia media={chapter.media} still={reduced} />
          </div>
          {/* Grade: soft vignette, legibility gradient, and a shade used to hand over */}
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_40%,rgba(14,33,28,0.6)_100%)]" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-forest-ink/80 via-forest-ink/25 to-transparent" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-forest-ink/55 to-transparent" />
          <div aria-hidden="true" className="mist absolute inset-0" />
          <div data-shade aria-hidden="true" className="absolute inset-0 bg-forest-ink opacity-0" />

          <div className={`absolute inset-x-0 bottom-[13%] px-6 md:bottom-[15%] md:px-16 ${finale && reduced ? 'hidden' : ''}`}>
            <div data-title className="mx-auto max-w-[1500px]">
              <p className="eyebrow text-brass">{chapter.eyebrow}</p>
              <h2 className="display mt-5 text-[clamp(3rem,8vw,7.5rem)] text-ivory drop-shadow-[0_2px_24px_rgba(0,0,0,0.45)]">{chapter.title}</h2>
              <p className="mt-5 max-w-[34ch] font-serif text-[clamp(1.25rem,2.2vw,1.9rem)] leading-snug text-ivory/85 italic">{chapter.line}</p>
            </div>
          </div>

          {(chapter.caption || chapter.credit) && (
            <p data-caption className="eyebrow absolute top-24 right-5 max-w-[60vw] text-right text-[0.55rem] leading-relaxed text-ivory/70 md:right-10">
              {chapter.caption}
              {chapter.credit && <span className="block normal-case tracking-normal opacity-80">{chapter.credit}</span>}
            </p>
          )}
        </div>

        {finale && (
          <div data-brand className={`absolute inset-x-0 bottom-0 flex h-[44%] flex-col items-center justify-center px-6 text-center md:h-[36%] ${reduced ? '' : 'invisible opacity-0'}`}>
            <img src={brand.logo} alt={brand.logoAlt} loading="lazy" className="w-[min(62vw,300px)]" />
            <p className="eyebrow mt-5 text-forest/70">{brand.descriptor}</p>
          </div>
        )}
      </div>

      {!reduced && chapter.leaf != null && <LeafPass targetId={chapter.id} variant={chapter.leaf} />}
    </section>
  )
}
