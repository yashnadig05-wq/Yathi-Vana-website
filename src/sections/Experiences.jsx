import { ArrowUpRight } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import { LeafLine } from '../components/Ornament'
import { experiences } from '../content/site'

const SWEEP = { sage: 'bg-sage', sandstone: 'bg-sandstone', forest: 'bg-ivory' }

export default function Experiences() {
  return (
    <section id="experiences" data-nav-theme="dark" className="grain grain-light relative overflow-hidden bg-forest py-28 text-ivory md:py-44">
      <LeafLine className="pointer-events-none absolute -bottom-10 -left-10 h-[70vh] w-auto rotate-[-18deg] text-ivory/10" />
      <div className="relative mx-auto max-w-[1400px] px-6 md:px-12">
        <SectionHeader chapter={experiences.chapter} label={experiences.label} title={experiences.title} dark />
        <ol className="mt-20 border-t border-ivory/15">
          {experiences.items.map((item, i) => (
            <li key={item.title} data-reveal className="group relative overflow-hidden border-b border-ivory/15">
              <span className={`absolute inset-0 origin-left scale-x-0 transition-transform duration-[900ms] ease-[var(--ease-luxe)] group-hover:scale-x-100 ${SWEEP[item.tone]}`} />
              <div className="relative grid items-center gap-4 py-10 transition-[padding] duration-700 ease-[var(--ease-luxe)] md:grid-cols-[6rem_1fr_1fr_3rem] md:py-14 md:group-hover:px-8">
                <span className="caps-serif text-sm text-brass transition-colors duration-700 group-hover:text-forest-ink/70">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="display text-[clamp(2.4rem,5vw,4.6rem)] transition-colors duration-700 group-hover:text-forest-ink">{item.title}</h3>
                <p className="max-w-md text-[1rem] leading-relaxed text-ivory/70 transition-colors duration-700 group-hover:text-forest-ink/80">{item.text}</p>
                <ArrowUpRight className="hidden text-brass transition-all duration-700 group-hover:rotate-45 group-hover:text-forest-ink md:block" strokeWidth={1.2} size={34} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
