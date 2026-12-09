import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { gsap } from '../animations/gsap'
import { useSmoothScroll } from '../animations/SmoothScroll'
import { brand, nav } from '../content/site'
import Magnetic from './Magnetic'

/**
 * Navigation adapts to what is beneath it:
 *  • over dark sections → ivory text
 *  • over light sections → forest text on a frosted ivory bar
 * It slips away when scrolling down and returns when scrolling up.
 */
export default function Nav({ visible }) {
  const scroller = useSmoothScroll()
  const bar = useRef(null)
  const overlay = useRef(null)
  const [theme, setTheme] = useState('dark')
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    let hidden = false
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY
      // Which section is under the nav?
      const probe = 36
      let t = 'light'
      for (const s of document.querySelectorAll('[data-nav-theme]')) {
        const r = s.getBoundingClientRect()
        if (r.top <= probe && r.bottom > probe) { t = s.dataset.navTheme; break }
      }
      setTheme(t)
      setSolid(y > 40 && t === 'light')
      const goingDown = y > last + 4
      const goingUp = y < last - 4
      if (goingDown && y > 400 && !hidden) { hidden = true; gsap.to(bar.current, { yPercent: -130, duration: 0.6, ease: 'power3.out' }) }
      if ((goingUp || y < 200) && hidden) { hidden = false; gsap.to(bar.current, { yPercent: 0, duration: 0.6, ease: 'power3.out' }) }
      last = y
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!visible) return
    gsap.fromTo(bar.current, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'power3.out', delay: 0.3 })
  }, [visible])

  useEffect(() => {
    const el = overlay.current
    if (!el) return
    if (open) {
      scroller?.stop()
      gsap.set(el, { display: 'flex' })
      gsap.fromTo(el, { clipPath: 'circle(0% at 92% 4%)' }, { clipPath: 'circle(150% at 92% 4%)', duration: 1, ease: 'expo.inOut' })
      gsap.fromTo(el.querySelectorAll('[data-menu-item]'), { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 1, ease: 'expo.out', delay: 0.35 })
    } else if (el.style.display === 'flex') {
      gsap.to(el, { clipPath: 'circle(0% at 92% 4%)', duration: 0.8, ease: 'expo.inOut', onComplete: () => gsap.set(el, { display: 'none' }) })
      scroller?.start()
    }
  }, [open, scroller])

  const go = (href) => (e) => {
    e.preventDefault()
    setOpen(false)
    setTimeout(() => scroller?.scrollTo(href), open ? 350 : 0)
  }

  const onDark = theme === 'dark' && !open
  const text = onDark ? 'text-ivory' : 'text-forest'

  return (
    <>
      <header
        ref={bar}
        className={`invisible fixed inset-x-0 top-0 z-[100] opacity-0 transition-[background-color,box-shadow,backdrop-filter] duration-700 ${
          solid ? 'bg-ivory/78 shadow-[0_1px_0_rgba(200,182,154,0.45)] backdrop-blur-xl' : 'bg-transparent'
        }`}
      >
        <nav aria-label="Main" className={`mx-auto flex max-w-[1600px] items-center justify-between px-5 py-3 md:px-10 ${text}`}>
          <a href="#top" onClick={go('#top')} aria-label="YATHI VANA — back to top" className="relative z-10 block">
            <span
              className={`flex items-center rounded-full px-4 py-1.5 transition-all duration-700 ${
                solid ? 'bg-transparent' : 'bg-ivory/90 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.45)] backdrop-blur'
              }`}
            >
              <img src={brand.logoSmall} alt={brand.logoAlt} className="h-11 w-auto md:h-12" width="566" height="328" />
            </span>
          </a>

          <ul className="hidden items-center gap-8 lg:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={go(item.href)} className="group relative py-2 text-[0.7rem] font-medium tracking-[0.24em] uppercase">
                  {item.label}
                  <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-brass transition-transform duration-500 ease-[var(--ease-luxe)] group-hover:origin-left group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>

          <div className="relative z-10 flex items-center gap-3">
            <span className="hidden sm:block">
            <Magnetic>
              <a
                href="#enquire"
                onClick={go('#enquire')}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[0.66rem] font-semibold tracking-[0.26em] uppercase transition-colors duration-500 hover:border-brass hover:bg-brass hover:text-ivory ${
                  onDark ? 'border-ivory/50' : 'border-forest/30'
                }`}
              >
                Enquire <ArrowUpRight size={14} strokeWidth={1.5} />
              </a>
            </Magnetic>
            </span>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors lg:hidden ${onDark ? 'border-ivory/40' : 'border-forest/25'}`}
            >
              {open ? <X size={18} strokeWidth={1.4} /> : <Menu size={18} strokeWidth={1.4} />}
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-menu"
        ref={overlay}
        className="grain fixed inset-0 z-[90] hidden flex-col justify-between bg-ivory px-6 pt-28 pb-10 text-forest lg:hidden"
        style={{ clipPath: 'circle(0% at 92% 4%)' }}
      >
        <ul className="space-y-1">
          {[...nav, { label: 'Enquire', href: '#enquire' }].map((item, i) => (
            <li key={item.href} className="overflow-hidden">
              <a data-menu-item href={item.href} onClick={go(item.href)} className="display flex items-baseline gap-4 py-1.5 text-[clamp(2.2rem,9vw,3.4rem)]">
                <span className="eyebrow text-brass">{String(i + 1).padStart(2, '0')}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="eyebrow text-forest/60">{brand.tagline}</p>
      </div>
    </>
  )
}
