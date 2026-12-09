import SectionHeader from '../components/SectionHeader'
import { events } from '../content/site'

/** Vertical timber slats — a nod to the architecture's facade rhythm. */
function Slats() {
  return (
    <div aria-hidden="true" className="relative h-[min(70vh,620px)] overflow-hidden">
      <div data-parallax="6" className="absolute -inset-y-[8%] inset-x-0 flex justify-between">
        {Array.from({ length: 13 }).map((_, i) => (
          <span
            key={i}
            className="block h-full w-[4.2%] bg-gradient-to-b from-brass/80 via-[#8a6c43] to-[#5b4326]"
            style={{ opacity: 0.55 + ((i * 37) % 10) / 25 }}
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ivory via-transparent to-ivory/40" />
      <div className="absolute inset-x-[12%] bottom-[12%] border border-sandstone/80 bg-ivory/92 p-8 text-center backdrop-blur-sm md:p-10">
        <p className="eyebrow text-brass">Gather</p>
        <p className="display mt-4 text-[clamp(1.8rem,3vw,2.8rem)] text-forest italic">Where the forest listens.</p>
      </div>
    </div>
  )
}

export default function Events() {
  return (
    <section id="gatherings" data-nav-theme="light" className="grain relative bg-ivory-soft py-28 md:py-44">
      <div className="mx-auto grid max-w-[1400px] items-center gap-16 px-6 md:px-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHeader chapter={events.chapter} label={events.label} title={events.title} intro={events.intro} />
          <ul data-reveal-stagger className="mt-14 border-t border-sandstone/60">
            {events.items.map((item, i) => (
              <li key={item} className="group flex items-baseline gap-6 border-b border-sandstone/60 py-6">
                <span className="caps-serif text-xs text-brass">{['I', 'II', 'III', 'IV'][i]}</span>
                <span className="display text-[1.7rem] text-forest transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:translate-x-3">{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <Slats />
        </div>
      </div>
    </section>
  )
}
