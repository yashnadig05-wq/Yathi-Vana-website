import { useRef } from 'react'
import { gsap, useGSAP } from '../animations/gsap'
import { prefersReducedMotion } from '../animations/env'
import SectionHeader from '../components/SectionHeader'
import { stay } from '../content/site'

const TONES = {
  forest: { bg: 'bg-forest', text: 'text-ivory', sub: 'text-ivory/70', line: 'stroke-ivory/25', accent: 'text-brass' },
  sandstone: { bg: 'bg-sandstone', text: 'text-forest-ink', sub: 'text-forest-ink/70', line: 'stroke-forest/25', accent: 'text-forest' },
  sage: { bg: 'bg-sage', text: 'text-forest-ink', sub: 'text-forest-ink/70', line: 'stroke-forest/25', accent: 'text-forest' },
  terracotta: { bg: 'bg-terracotta', text: 'text-ivory', sub: 'text-ivory/75', line: 'stroke-ivory/25', accent: 'text-ivory' },
}

/** Abstract botanical linework, unique per theme (no photography implied). */
function ThemeArt({ index, className }) {
  const r = 34 + index * 8
  return (
    <svg viewBox="0 0 200 200" fill="none" strokeWidth="0.7" className={className} aria-hidden="true">
      {Array.from({ length: 7 }).map((_, i) => (
        <circle key={i} cx="100" cy="100" r={r - i * 4 + i * i} />
      ))}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + index * 0.3
        return <path key={i} d={`M100 100 Q ${100 + Math.cos(a + 0.4) * 60} ${100 + Math.sin(a + 0.4) * 60} ${100 + Math.cos(a) * 92} ${100 + Math.sin(a) * 92}`} />
      })}
    </svg>
  )
}

function ThemeCard({ theme, index }) {
  const t = TONES[theme.tone]
  return (
    <article
      data-theme-card
      className={`group relative flex h-[min(78svh,640px)] w-[82vw] shrink-0 snap-center flex-col justify-between overflow-hidden p-8 sm:w-[60vw] md:p-12 lg:w-[38vw] ${t.bg} ${t.text}`}
    >
      <ThemeArt index={index} className={`absolute -right-[18%] -bottom-[14%] w-[85%] transition-transform duration-[2000ms] ease-[var(--ease-luxe)] group-hover:scale-110 group-hover:rotate-12 ${t.line}`} />
      <div className="relative flex items-start justify-between">
        <span className="font-serif text-[5.5rem] leading-none opacity-30">{String(index + 1).padStart(2, '0')}</span>
        <span className={`eyebrow ${t.sub}`}>{theme.count}</span>
      </div>
      <div className="relative">
        <p className={`eyebrow ${t.accent}`}>{theme.line}</p>
        <h3 className="display mt-4 text-[clamp(3rem,5vw,4.6rem)]">{theme.name}</h3>
        <p className={`mt-5 max-w-sm text-[1rem] leading-relaxed ${t.sub}`}>{theme.text}</p>
        <span className="mt-8 block h-px w-full origin-left scale-x-[0.25] bg-current opacity-40 transition-transform duration-1000 ease-[var(--ease-luxe)] group-hover:scale-x-100" />
      </div>
    </article>
  )
}

export default function Stay() {
  const root = useRef(null)
  const track = useRef(null)
  const pin = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      // Counters
      root.current.querySelectorAll('[data-count]').forEach((el) => {
        const end = parseInt(el.dataset.count, 10)
        const obj = { v: 0 }
        gsap.to(obj, {
          v: end,
          duration: 2,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          onUpdate: () => (el.textContent = String(Math.round(obj.v)).padStart(2, '0')),
        })
      })
      // Desktop: the themes glide sideways while the section holds still.
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        const distance = () => track.current.scrollWidth - window.innerWidth
        gsap.to(track.current, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section id="stay" ref={root} data-nav-theme="dark" className="grain grain-light relative bg-forest-ink text-ivory">
      <div className="mx-auto max-w-[1400px] px-6 pt-28 md:px-12 md:pt-44">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader chapter={stay.chapter} label={stay.label} title={stay.title} intro={stay.intro} dark />
          </div>
          <dl data-reveal-stagger className="grid grid-cols-3 gap-6 self-end border-t border-ivory/15 pt-8 lg:col-span-5">
            {stay.stats.map((s) => (
              <div key={s.label}>
                <dd data-count={parseInt(s.value, 10)} className="font-serif text-[clamp(2.8rem,5vw,4.4rem)] leading-none text-brass">
                  {s.value}
                </dd>
                <dt className="eyebrow mt-3 text-[0.6rem] leading-relaxed text-ivory/60">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <figure className="relative mt-20 md:mt-28">
          <div data-img-reveal className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/9]">
            <div data-parallax="7" className="absolute -inset-y-[10%] inset-x-0">
              <img src={stay.image} srcSet={`${stay.imageSmall} 960w, ${stay.image} 1672w`} sizes="(min-width: 1400px) 1300px, 100vw" alt={stay.imageAlt} loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
          <figcaption className="eyebrow mt-4 text-[0.58rem] text-ivory/50">{stay.imageCaption}</figcaption>
        </figure>
      </div>

      <div ref={pin} className="relative overflow-hidden pt-24 pb-28 lg:flex lg:h-svh lg:items-center lg:py-0">
        <div
          ref={track}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 [scrollbar-width:none] md:px-12 lg:snap-none lg:overflow-visible lg:pr-[10vw] lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          <div className="flex w-[70vw] shrink-0 snap-start flex-col justify-start pt-4 sm:w-[44vw] lg:w-[26vw] lg:justify-end lg:pt-0">
            <p className="eyebrow text-brass">The four themes</p>
            <p className="display mt-5 text-[clamp(2.2rem,3.4vw,3.2rem)] text-ivory">Five cottages each. One forest.</p>
            <p className="mt-5 hidden text-sm text-ivory/55 lg:block">Keep scrolling to wander through them →</p>
            <p className="mt-5 text-sm text-ivory/55 lg:hidden">Swipe to explore →</p>
          </div>
          {stay.themes.map((t, i) => (
            <ThemeCard key={t.name} theme={t} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
