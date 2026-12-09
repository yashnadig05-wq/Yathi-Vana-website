import { Leaf, Flame } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import { dining } from '../content/site'

const ICONS = [Leaf, Flame]

/** A slowly turning ring of words — the restaurant's two traditions. */
function Seal() {
  const text = 'VEGETARIAN · NON-VEGETARIAN · YATHI VANA · '
  return (
    <div data-reveal className="relative mx-auto aspect-square w-[min(78vw,420px)]">
      <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full animate-[spin-slow_40s_linear_infinite] text-forest" aria-hidden="true">
        <defs>
          <path id="ring" d="M150,150 m-118,0 a118,118 0 1,1 236,0 a118,118 0 1,1 -236,0" />
        </defs>
        <text className="fill-current font-sans text-[13px] tracking-[0.42em]">
          <textPath href="#ring">{text.repeat(2)}</textPath>
        </text>
      </svg>
      <div className="absolute inset-[18%] rounded-full border border-sandstone" />
      <div className="absolute inset-[24%] flex items-center justify-center rounded-full bg-forest text-ivory">
        <div className="text-center">
          <p className="eyebrow text-brass">Dining</p>
          <p className="display mt-3 text-[clamp(1.8rem,3vw,2.6rem)] italic">Two traditions,</p>
          <p className="display text-[clamp(1.8rem,3vw,2.6rem)] italic">one table.</p>
        </div>
      </div>
    </div>
  )
}

export default function Dining() {
  return (
    <section id="dining" data-nav-theme="light" className="grain relative overflow-hidden bg-ivory py-28 md:py-44">
      <div className="mx-auto grid max-w-[1400px] items-center gap-20 px-6 md:px-12 lg:grid-cols-2">
        <div>
          <SectionHeader chapter={dining.chapter} label={dining.label} title={dining.title} intro={dining.intro} />
          <div className="mt-14 space-y-5">
            {dining.offerings.map((o, i) => {
              const Icon = ICONS[i % ICONS.length]
              return (
                <div
                  key={o.title}
                  data-reveal
                  data-delay={i * 0.1}
                  className="group relative flex gap-6 overflow-hidden border border-sandstone/60 p-7 transition-colors duration-700 hover:border-brass/70 md:p-8"
                >
                  <span className="absolute inset-0 origin-bottom scale-y-0 bg-forest transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:scale-y-100" />
                  <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brass/60 text-brass transition-colors duration-700">
                    <Icon size={18} strokeWidth={1.3} />
                  </span>
                  <div className="relative">
                    <h3 className="display text-3xl text-forest transition-colors duration-700 group-hover:text-ivory">{o.title}</h3>
                    <p className="mt-2 text-[0.97rem] leading-relaxed text-forest/72 transition-colors duration-700 group-hover:text-ivory/75">{o.text}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <Seal />
      </div>
    </section>
  )
}
