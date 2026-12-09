/** Small helpers describing the visitor's device and preferences. */
const mm = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches

export const prefersReducedMotion = () => mm('(prefers-reduced-motion: reduce)')
export const hasFinePointer = () => mm('(hover: hover) and (pointer: fine)')
export const isCoarsePointer = () => mm('(pointer: coarse)')
