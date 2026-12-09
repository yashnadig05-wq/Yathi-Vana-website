import { Ornament } from '../components/Ornament'
import { leaders, leadershipIntro } from '../content/leadership'

/** A framed portrait in a sandstone mat with brass corner details. */
function Portrait({ leader, senior }) {
  return (
    <figure className="relative">
      <div className="relative border border-sandstone/80 bg-ivory-soft p-2.5 transition-colors duration-700 group-hover:border-brass/80 md:p-3">
        <div data-img-reveal className="relative aspect-[3/4] overflow-hidden bg-white">
          <img
            src={leader.portrait}
            srcSet={`${leader.portraitSmall} 480w, ${leader.portrait} ${senior ? 738 : 1075}w`}
            sizes={senior ? '(min-width: 1024px) 420px, 90vw' : '(min-width: 1024px) 340px, 90vw'}
            alt={leader.portraitAlt}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-[1600ms] ease-[var(--ease-luxe)] group-hover:scale-[1.035]"
          />
        </div>
      </div>
      {/* brass corner ticks */}
      {['-top-2 -left-2 border-t border-l', '-top-2 -right-2 border-t border-r', '-bottom-2 -left-2 border-b border-l', '-bottom-2 -right-2 border-b border-r'].map((c) => (
        <span key={c} aria-hidden="true" className={`absolute h-5 w-5 border-brass/80 transition-all duration-700 group-hover:h-7 group-hover:w-7 ${c}`} />
      ))}
    </figure>
  )
}

function Message({ leader, senior }) {
  const paras = leader.message
  const last = paras.length - 1
  return (
    <div data-reveal-stagger className={senior ? 'space-y-5' : 'space-y-4'}>
      {paras.map((p, i) =>
        i === last ? (
          <p key={i} className={`border-l border-brass/60 pl-5 font-serif italic leading-snug text-forest ${senior ? 'text-[1.5rem] md:text-[1.7rem]' : 'text-[1.3rem] md:text-[1.4rem]'}`}>
            {p}
            <span className="text-brass">”</span>
          </p>
        ) : (
          <p key={i} className={`leading-[1.85] text-forest/78 ${senior ? 'text-[1.02rem]' : 'text-[0.97rem]'}`}>
            {i === 0 && <span className="mr-1 font-serif text-[2.4rem] leading-[0] text-brass align-[-0.35em]">“</span>}
            {p}
          </p>
        ),
      )}
    </div>
  )
}

function LeaderCard({ leader, senior }) {
  return (
    <article
      aria-labelledby={`${leader.id}-name`}
      className={`group relative border border-sandstone/60 bg-ivory-soft/80 transition-[border-color,box-shadow,transform] duration-700 ease-[var(--ease-luxe)] hover:-translate-y-1 hover:border-brass/60 hover:shadow-[0_40px_80px_-50px_rgba(33,70,56,0.45)] ${
        senior ? 'p-6 sm:p-10 lg:p-16' : 'p-6 sm:p-10 lg:p-12'
      }`}
    >
      <div className={`grid items-start gap-10 lg:gap-16 ${senior ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : 'lg:grid-cols-[minmax(0,7.5fr)_minmax(0,4.5fr)]'}`}>
        <div className={`${senior ? '' : 'lg:order-2'} mx-auto w-full ${senior ? 'max-w-[420px]' : 'max-w-[340px]'} lg:sticky lg:top-28`}>
          <Portrait leader={leader} senior={senior} />
        </div>
        <div className={senior ? '' : 'lg:order-1'}>
          <p data-reveal className="eyebrow text-brass">{leader.role}</p>
          <h3
            id={`${leader.id}-name`}
            data-split
            className={`caps-serif mt-5 leading-tight text-forest ${senior ? 'text-[clamp(2.1rem,4vw,3.4rem)]' : 'text-[clamp(1.8rem,3.2vw,2.6rem)]'}`}
          >
            {leader.name}
          </h3>
          <p data-reveal className="eyebrow mt-4 text-[0.66rem] text-forest/70">{leader.designation}</p>
          <span data-line className="my-8 block h-px w-full origin-left bg-gradient-to-r from-brass/80 via-sandstone/60 to-transparent" />
          <Message leader={leader} senior={senior} />
        </div>
      </div>
    </article>
  )
}

export default function Leadership() {
  const [chairman, ...others] = leaders
  return (
    <section id="people" data-nav-theme="light" className="grain relative bg-[#efe9db] py-28 md:py-40">
      <div className="mx-auto max-w-[1300px] px-5 md:px-10">
        <header className="mx-auto max-w-3xl text-center">
          <p data-reveal className="eyebrow text-brass">{leadershipIntro.chapter}</p>
          <h2 data-split className="caps-serif mt-6 text-[clamp(1.9rem,4.4vw,3.6rem)] leading-[1.15] text-forest">
            {leadershipIntro.title}
          </h2>
          <Ornament className="mt-8" />
          <p data-reveal className="mt-8 font-serif text-[clamp(1.2rem,2vw,1.5rem)] text-forest/75 italic">
            “{leadershipIntro.subtitle}”
          </p>
        </header>

        <div className="mt-20 space-y-14 md:mt-28 md:space-y-20">
          <LeaderCard leader={chairman} senior />
          {others.map((l) => (
            <div key={l.id} className="lg:pl-[10%]">
              <LeaderCard leader={l} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
