/** A small diamond flanked by brass hairlines — a quiet section divider. */
export function Ornament({ className = '' }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-4 ${className}`}>
      <span data-line className="hairline h-px w-24 origin-right" />
      <span className="h-1.5 w-1.5 rotate-45 bg-brass" />
      <span data-line className="hairline h-px w-24 origin-left" />
    </div>
  )
}

/** A hand-drawn style leaf outline that draws itself while scrolling. */
export function LeafLine({ className = '', stroke = 'currentColor' }) {
  return (
    <svg data-draw viewBox="0 0 120 260" fill="none" stroke={stroke} strokeWidth="0.9" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M60 252 C60 200 60 120 60 22" />
      <path d="M60 22 C34 52 14 92 14 132 C14 176 36 206 60 222 C84 206 106 176 106 132 C106 92 86 52 60 22 Z" />
      <path d="M60 70 C50 64 40 62 30 64" />
      <path d="M60 70 C70 64 80 62 90 64" />
      <path d="M60 104 C46 96 32 94 20 98" />
      <path d="M60 104 C74 96 88 94 100 98" />
      <path d="M60 140 C46 132 32 132 18 138" />
      <path d="M60 140 C74 132 88 132 102 138" />
      <path d="M60 176 C48 170 36 170 26 176" />
      <path d="M60 176 C72 170 84 170 94 176" />
    </svg>
  )
}
