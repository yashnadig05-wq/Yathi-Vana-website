import { ArrowUp } from 'lucide-react'
import { useSmoothScroll } from '../animations/SmoothScroll'
import Magnetic from '../components/Magnetic'
import { Ornament } from '../components/Ornament'
import { brand, footer, nav } from '../content/site'

export default function Footer() {
  const scroller = useSmoothScroll()
  const go = (href) => (e) => {
    e.preventDefault()
    scroller?.scrollTo(href)
  }
  return (
    <footer data-nav-theme="light" className="grain relative bg-ivory pt-24 text-forest">
      <div className="mx-auto max-w-[1400px] px-6 text-center md:px-12">
        <img data-reveal src={brand.logo} alt={brand.logoAlt} loading="lazy" className="mx-auto w-[min(70vw,360px)]" />
        <Ornament className="mt-12" />
        <nav aria-label="Footer" className="mt-12">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-4">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={go(n.href)} className="text-[0.68rem] font-medium tracking-[0.26em] text-forest/70 uppercase transition-colors hover:text-brass">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mt-20 bg-forest-ink text-ivory/60">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-5 px-6 py-7 text-center text-xs md:flex-row md:px-12 md:text-left">
          <p>{footer.copyright}</p>
          <p className="max-w-md">{footer.note}</p>
          <Magnetic>
            <a href="#top" onClick={go('#top')} className="eyebrow inline-flex items-center gap-2 text-[0.6rem] text-ivory/80 hover:text-brass" data-cursor="Top">
              Back to top <ArrowUp size={13} strokeWidth={1.5} />
            </a>
          </Magnetic>
        </div>
      </div>
    </footer>
  )
}
