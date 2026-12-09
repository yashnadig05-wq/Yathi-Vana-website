import { MapPin } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import { location } from '../content/site'

/** An illustrative, not-to-scale route line — no real geography is implied. */
function RouteArt() {
  return (
    <figure className="relative">
      <div className="relative aspect-square w-full overflow-hidden border border-forest/15 bg-[#b3c0ab]">
        <svg data-draw viewBox="0 0 400 400" fill="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => (
            <path key={`c${i}`} d={`M${-20 + i * 8} ${60 + i * 40} C 120 ${20 + i * 44}, 260 ${110 + i * 34}, 420 ${40 + i * 42}`} stroke="rgba(33,70,56,0.13)" strokeWidth="0.8" />
          ))}
          <path d="M-10 330 C 90 300, 120 210, 200 190 S 330 120, 410 60" stroke="#214638" strokeWidth="2.2" />
          <path d="M-10 330 C 90 300, 120 210, 200 190 S 330 120, 410 60" stroke="#F3EFE4" strokeWidth="0.8" strokeDasharray="6 8" />
          <path d="M228 182 C 240 200, 250 214, 262 226" stroke="#B39561" strokeWidth="1.4" />
        </svg>
        <span className="eyebrow absolute top-[38%] left-[18%] rotate-[-28deg] text-[0.6rem] text-forest/80">NH48</span>
        <div className="absolute top-[56.5%] left-[65.5%] -translate-x-1/2 -translate-y-1/2">
          <span className="absolute inset-0 m-auto h-4 w-4 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full bg-brass" />
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-forest text-ivory shadow-lg">
            <MapPin size={16} strokeWidth={1.5} />
          </span>
          <span className="caps-serif absolute top-1/2 left-12 -translate-y-1/2 whitespace-nowrap text-sm text-forest">Yathi Vana</span>
        </div>
      </div>
      <figcaption className="eyebrow mt-4 text-[0.58rem] text-forest/55">Illustrative · not to scale</figcaption>
    </figure>
  )
}

export default function Location() {
  return (
    <section id="location" data-nav-theme="light" className="grain relative bg-sage py-28 md:py-44">
      <div className="mx-auto grid max-w-[1400px] items-center gap-16 px-6 md:px-12 lg:grid-cols-2">
        <div>
          <SectionHeader chapter={location.chapter} label={location.label} title={location.title} intro={location.intro} />
          <p data-reveal className="mt-8 max-w-md border-l border-forest/40 pl-5 text-[0.95rem] leading-relaxed text-forest/75">{location.note}</p>
        </div>
        <RouteArt />
      </div>
    </section>
  )
}
