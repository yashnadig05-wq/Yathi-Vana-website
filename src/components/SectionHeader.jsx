/** Chapter label + title used at the top of each section. */
export default function SectionHeader({ chapter, label, title, intro, align = 'left', dark = false, className = '' }) {
  const centered = align === 'center'
  return (
    <header className={`${centered ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      <p data-reveal className={`eyebrow flex items-center gap-4 ${centered ? 'justify-center' : ''} text-brass`}>
        <span>{chapter}</span>
        <span className="h-px w-10 bg-brass/60" />
        <span className={dark ? 'text-ivory/70' : 'text-forest/70'}>{label}</span>
      </p>
      <h2 data-split className={`display mt-6 text-[clamp(2.6rem,6vw,5.2rem)] ${dark ? 'text-ivory' : 'text-forest'}`}>
        {title}
      </h2>
      {intro && (
        <p data-reveal className={`mt-7 max-w-xl text-[1.02rem] leading-relaxed ${centered ? 'mx-auto' : ''} ${dark ? 'text-ivory/72' : 'text-forest/75'}`}>
          {intro}
        </p>
      )}
    </header>
  )
}
