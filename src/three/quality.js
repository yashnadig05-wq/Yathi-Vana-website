import { prefersReducedMotion, isCoarsePointer } from '../animations/env'

/**
 * Chooses how much 3D a device receives.
 *   high   → desktops & laptops: the full forest
 *   medium → tablets (iPad): roughly half the detail
 *   low    → phones: a lighter forest
 *   static → no WebGL, reduced motion, or very low-power devices: photographic hero
 * Add ?quality=high|medium|low|static to the URL to force a level (useful for testing).
 */
export const TIERS = {
  high: { dpr: [1, 1.75], trees: 150, leaves: 16000, ferns: 4200, dust: 700, shafts: 9, terrainSegs: 180, antialias: true, scroll: 520 },
  medium: { dpr: [1, 1.4], trees: 110, leaves: 9000, ferns: 2400, dust: 380, shafts: 6, terrainSegs: 120, antialias: true, scroll: 460 },
  low: { dpr: [1, 1.3], trees: 80, leaves: 5200, ferns: 1300, dust: 200, shafts: 4, terrainSegs: 80, antialias: false, scroll: 400 },
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export function detectTier() {
  const forced = new URLSearchParams(window.location.search).get('quality')
  if (forced && (forced === 'static' || TIERS[forced])) return forced
  if (prefersReducedMotion() || !hasWebGL()) return 'static'
  const mem = navigator.deviceMemory ?? 4
  const cores = navigator.hardwareConcurrency ?? 4
  if (mem <= 1 || cores <= 2) return 'static'
  const shortSide = Math.min(window.screen.width, window.screen.height)
  if (isCoarsePointer()) return shortSide < 600 ? 'low' : 'medium'
  if (mem <= 2) return 'low'
  return 'high'
}
