import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { gsap, ScrollTrigger, SplitText, useGSAP } from '../animations/gsap'
import { useSmoothScroll } from '../animations/SmoothScroll'
import { hasFinePointer } from '../animations/env'
import { LuxeButton } from '../components/Magnetic'
import { brand, hero } from '../content/site'
import { heroState } from '../three/heroState'
import { TIERS } from '../three/quality'

// The 3D engine downloads separately, so the rest of the site is never held up.
const ForestExperience = lazy(() => import('../three/ForestExperience'))

/** If anything goes wrong in 3D, quietly fall back to the photographic hero. */
class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail?.()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function Hero({ tier: initialTier, started, onReady }) {
  const [tier, setTier] = useState(initialTier)
  const [active, setActive] = useState(true)
  const isStatic = tier === 'static'
  const root = useRef(null)
  const stage = useRef(null)
  const scroller = useSmoothScroll()

  const fallBack = () => {
    setTier('static')
    onReady?.()
  }

  // Static hero: ready as soon as its photograph has loaded.
  useEffect(() => {
    if (!isStatic) return
    const img = new Image()
    img.onload = img.onerror = () => onReady?.()
    img.src = hero.revealImageSmall
  }, [isStatic, onReady])

  // Pause the 3D when the opening is scrolled past.
  useEffect(() => {
    if (isStatic) return
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: '10% 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [isStatic])

  // Mouse parallax for the 3D camera.
  useEffect(() => {
    if (isStatic || !hasFinePointer()) return
    const move = (e) => {
      gsap.to(heroState.pointer, { x: (e.clientX / window.innerWidth) * 2 - 1, y: -((e.clientY / window.innerHeight) * 2 - 1), duration: 1.2, ease: 'power2.out' })
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [isStatic])

  // Scroll choreography for everything layered over the 3D.
  useGSAP(
    () => {
      if (isStatic) return
      heroState.progress = 0
      const q = gsap.utils.selector(root)
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            heroState.progress = self.progress
            root.current.dataset.navTheme = self.progress > 0.86 ? 'light' : 'dark'
          },
        },
      })
      const scene = (i, inAt, outAt) => {
        const el = q(`[data-scene="${i}"]`)
        if (inAt !== null) tl.fromTo(el, { autoAlpha: 0, y: 40, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.04 }, inAt)
        tl.to(el, { autoAlpha: 0, y: -40, filter: 'blur(8px)', duration: 0.04 }, outAt)
      }
      tl.set({}, {}, 1) // timeline length = 1 → positions read as scroll progress
      tl.to(q('[data-cue]'), { autoAlpha: 0, duration: 0.03 }, 0.01)
      tl.fromTo(q('[data-scene="0"]'), { autoAlpha: 1, y: 0, filter: 'blur(0px)' }, { autoAlpha: 0, y: -40, filter: 'blur(8px)', duration: 0.04 }, 0.1)
      scene(1, 0.17, 0.34)
      scene(2, 0.43, 0.56)
      // The forest opens onto the resort.
      tl.fromTo(q('[data-reveal-photo]'), { clipPath: 'circle(0% at 50% 58%)' }, { clipPath: 'circle(80% at 50% 58%)', duration: 0.14, ease: 'power2.inOut' }, 0.6)
      tl.fromTo(q('[data-reveal-photo] img'), { scale: 1.35 }, { scale: 1.04, duration: 0.26 }, 0.6)
      scene(3, 0.67, 0.8)
      tl.fromTo(q('[data-photo-caption]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, 0.7)
      // Ivory veil rises; the brand appears.
      tl.fromTo(q('[data-veil]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.09, ease: 'power2.inOut' }, 0.82)
      tl.fromTo(q('[data-brand-logo]'), { autoAlpha: 0, scale: 0.92, filter: 'blur(10px)' }, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 0.06 }, 0.88)
      tl.fromTo(q('[data-brand-line]'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.04 }, 0.92)
      tl.fromTo(q('[data-brand-cta]'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.04 }, 0.94)
    },
    { scope: root, dependencies: [isStatic], revertOnUpdate: true },
  )

  // After the loader lifts: the opening camera move and first line of text.
  useGSAP(
    () => {
      if (!started) return
      const q = gsap.utils.selector(root)
      if (isStatic) {
        gsap.from(q('[data-static-in]'), { autoAlpha: 0, y: 30, stagger: 0.15, duration: 1.4, ease: 'power3.out' })
        return
      }
      gsap.fromTo(heroState, { intro: 0 }, { intro: 1, duration: 4.2, ease: 'power2.inOut' })
      const title = q('[data-scene="0"] h1')[0]
      const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'split-line' })
      gsap.from(split.lines, { yPercent: 115, duration: 1.6, ease: 'expo.out', stagger: 0.12, delay: 0.5 })
      gsap.from(q('[data-scene="0"] [data-eyebrow]'), { autoAlpha: 0, y: 16, duration: 1.2, delay: 0.3 })
      gsap.from(q('[data-cue], [data-skip]'), { autoAlpha: 0, y: 12, duration: 1.2, delay: 1.6, stagger: 0.15 })
      ScrollTrigger.refresh()
    },
    { scope: root, dependencies: [started, isStatic] },
  )

  const skip = () => scroller?.scrollTo('#story')

  if (isStatic) {
    return (
      <section id="top" ref={root} data-nav-theme="dark" className="relative h-svh min-h-[560px] overflow-hidden bg-forest-ink">
        <img src={hero.revealImage} srcSet={`${hero.revealImageSmall} 960w, ${hero.revealImage} 1672w`} sizes="100vw" alt={hero.revealImageAlt} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-ink/55 via-forest-ink/20 to-forest-ink/75" />
        <div className="relative z-10 flex h-full flex-col items-center justify-end px-6 pb-16 text-center md:justify-center md:pb-0">
          <div data-static-in className="grain relative rounded-[2px] bg-ivory/95 px-8 py-10 shadow-2xl md:px-14 md:py-12">
            <img src={brand.logo} alt={brand.logoAlt} className="mx-auto w-[min(70vw,380px)]" />
          </div>
          <p data-static-in className="eyebrow mt-8 text-ivory/85">{brand.descriptor}</p>
          <div data-static-in className="mt-7">
            <LuxeButton tone="ivory" onClick={skip} icon={<ArrowDown size={14} strokeWidth={1.5} />}>{hero.cta}</LuxeButton>
          </div>
        </div>
        <p className="eyebrow absolute right-5 bottom-4 text-[0.55rem] text-ivory/60">{hero.revealCaption}</p>
      </section>
    )
  }

  return (
    <section
      id="top"
      ref={root}
      data-nav-theme="dark"
      className="relative bg-forest-ink"
      style={{ height: `${TIERS[tier]?.scroll ?? 460}svh` }}
    >
      <div ref={stage} className="sticky top-0 h-svh w-full overflow-hidden">
        <SceneBoundary onFail={fallBack}>
          <Suspense fallback={null}>
            <ForestExperience tier={tier} active={active} onReady={onReady} onContextLost={fallBack} />
          </Suspense>
        </SceneBoundary>

        {/* Cinematic framing: soft vignette and letterbox-like gradients */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_45%,rgba(14,33,28,0.55)_100%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-forest-ink/60 to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-forest-ink/60 via-forest-ink/25 to-transparent md:h-40 md:via-transparent" />

        {/* Scene captions */}
        {hero.scenes.slice(0, 3).map((s, i) => (
          <div
            key={i}
            data-scene={i}
            className={`pointer-events-none invisible absolute inset-x-0 px-6 opacity-0 md:px-16 ${
              i === 0 ? 'bottom-[18%] md:bottom-[16%]' : i === 1 ? 'top-[16%] md:top-[18%]' : 'bottom-[14%]'
            }`}
          >
            <div className={`mx-auto max-w-[1500px] ${i > 0 ? 'text-right' : ''}`}>
              <p data-eyebrow className="eyebrow text-brass">{s.eyebrow}</p>
              {i === 0 ? (
                <h1 className="display mt-5 max-w-[14ch] text-[clamp(2.8rem,7.4vw,7rem)] text-ivory drop-shadow-[0_2px_24px_rgba(0,0,0,0.55)]">
                  {s.title}
                </h1>
              ) : (
                <p className={`display mt-5 max-w-[17ch] text-[clamp(2.2rem,5.4vw,5rem)] text-ivory drop-shadow-[0_2px_24px_rgba(0,0,0,0.55)] ${i > 0 ? 'ml-auto' : ''}`}>
                  {s.title}
                </p>
              )}
            </div>
          </div>
        ))}

        {/* The forest opens onto the resort */}
        <div data-reveal-photo className="absolute inset-0 overflow-hidden" style={{ clipPath: 'circle(0% at 50% 58%)' }}>
          <img
            src={hero.revealImage}
            srcSet={`${hero.revealImageSmall} 960w, ${hero.revealImage} 1672w`}
            sizes="100vw"
            alt={hero.revealImageAlt}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-ink/75 via-forest-ink/10 to-forest-ink/30" />
          <div data-scene={3} className="pointer-events-none invisible absolute inset-x-0 bottom-[12%] px-6 opacity-0 md:px-16">
            <div className="mx-auto max-w-[1500px]">
              <p className="eyebrow text-brass">{hero.scenes[3].eyebrow}</p>
              <p className="display mt-5 max-w-[18ch] text-[clamp(2.2rem,5.4vw,5rem)] text-ivory">{hero.scenes[3].title}</p>
            </div>
          </div>
          <p data-photo-caption className="eyebrow invisible absolute top-24 right-5 text-[0.55rem] text-ivory/70 opacity-0 md:right-10">
            {hero.revealCaption}
          </p>
        </div>

        {/* Ivory veil with the approved logo */}
        <div data-veil className="grain absolute inset-0 flex flex-col items-center justify-center bg-ivory px-6 text-center" style={{ clipPath: 'inset(100% 0% 0% 0%)' }}>
          <img data-brand-logo src={brand.logo} alt={brand.logoAlt} className="w-[min(78vw,520px)]" />
          <div data-brand-line className="mt-10 flex items-center gap-4">
            <span className="hidden h-px w-10 bg-brass/70 sm:block" />
            <p className="eyebrow text-forest/70">{brand.descriptor}</p>
            <span className="hidden h-px w-10 bg-brass/70 sm:block" />
          </div>
          <div data-brand-cta className="mt-10">
            <LuxeButton tone="forest" onClick={skip} data-cursor="Explore" icon={<ArrowRight size={14} strokeWidth={1.5} />}>
              {hero.cta}
            </LuxeButton>
          </div>
        </div>

        {/* Scroll cue + skip */}
        <div data-cue className="pointer-events-none absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 text-ivory/80">
          <span className="eyebrow text-[0.58rem]">{hero.scrollCue}</span>
          <span className="relative block h-12 w-px overflow-hidden bg-ivory/25">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_2.2s_ease-in-out_infinite] bg-brass" />
          </span>
        </div>
        <button
          data-skip
          type="button"
          onClick={skip}
          className="eyebrow absolute right-5 bottom-7 z-10 text-[0.58rem] text-ivory/70 transition-colors hover:text-brass md:right-10"
        >
          {hero.skip} →
        </button>
      </div>
    </section>
  )
}
