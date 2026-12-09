import { useRef } from 'react'
import { gsap, useGSAP } from '../animations/gsap'
import { prefersReducedMotion } from '../animations/env'
import { LeafLine } from '../components/Ornament'
import { story } from '../content/site'

export default function OurStory() {
  const root = useRef(null)

  // The statement brightens word by word as it is read.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo(
        root.current.querySelectorAll('[data-word]'),
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: '[data-statement]', start: 'top 80%', end: 'bottom 45%', scrub: 0.8 },
        },
      )
    },
    { scope: root },
  )

  return (
    <section id="story" ref={root} data-nav-theme="light" className="grain relative overflow-hidden bg-ivory py-28 md:py-44">
      <LeafLine className="pointer-events-none absolute -right-16 bottom-16 h-[52vh] w-auto rotate-[14deg] text-sandstone/60 md:right-[3%]" />

      <div className="relative mx-auto grid max-w-[1400px] gap-14 px-6 md:px-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <div className="lg:sticky lg:top-32">
            <p data-reveal className="eyebrow text-brass">{story.chapter}</p>
            <p data-reveal className="caps-serif mt-3 text-sm text-forest/70">{story.label}</p>
            <span data-line className="mt-6 block h-px w-16 origin-left bg-brass/70" />
          </div>
        </div>

        <div className="lg:col-span-9">
          <p data-statement className="display text-[clamp(2.1rem,4.6vw,4.4rem)] leading-[1.08] text-forest">
            {story.statement.split(' ').map((w, i) => (
              <span key={i} data-word className="inline-block whitespace-pre">
                {w}{' '}
              </span>
            ))}
          </p>

          <div className="mt-20 grid gap-10 md:grid-cols-2 md:gap-14">
            {story.paragraphs.map((p, i) => (
              <p
                key={i}
                data-reveal
                data-delay={i * 0.08}
                className={`text-[1.02rem] leading-[1.85] text-forest/78 ${i === 2 ? 'font-serif text-[1.45rem] leading-snug text-forest italic md:col-span-2 md:max-w-2xl' : ''}`}
              >
                {p}
              </p>
            ))}
          </div>

          <ul data-reveal-stagger className="mt-24 grid gap-px overflow-hidden border-y border-sandstone/50 md:grid-cols-3">
            {story.principles.map((pr) => (
              <li key={pr.title} className="group relative py-10 md:px-8 md:first:pl-0">
                <span className="caps-serif text-xs text-brass">{pr.numeral}</span>
                <h3 className="display mt-4 text-3xl text-forest">{pr.title}</h3>
                <p className="mt-3 max-w-xs text-[0.95rem] leading-relaxed text-forest/70">{pr.text}</p>
                <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-brass transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:scale-x-100 md:left-8 md:w-[calc(100%-4rem)] md:group-first:left-0" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
