/**
 * Shared geometry of the forest world, so trees, river, terrain and camera
 * all agree on where things are. Units are roughly metres; the journey
 * travels from +z (start, in the canopy) toward -z (the clearing).
 */
export const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export const lerp = (a, b, t) => a + (b - a) * t
export const clamp01 = (x) => Math.min(1, Math.max(0, x))

/** Deterministic random numbers, so the forest is identical on every visit. */
export function rng(seed = 1) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  return lerp(lerp(a, b, u), lerp(c, d, u), v)
}
export function fbm(x, y) {
  let v = 0, amp = 0.5, f = 1
  for (let i = 0; i < 4; i++) { v += amp * noise(x * f, y * f); f *= 2.03; amp *= 0.5 }
  return v
}

/* The river meanders gently along z. */
export const RIVER_HALF = 2.6
export const riverX = (z) => 2.4 * Math.sin(z * 0.065) + 1.1 * Math.sin(z * 0.16 + 1.3)

/** Ground height: a soft valley carved by the river, with rolling forest floor. */
export function terrainHeight(x, z) {
  const d = Math.abs(x - riverX(z))
  const bank = smoothstep(RIVER_HALF - 0.8, RIVER_HALF + 3.2, d)
  const roll = fbm(x * 0.045 + 10, z * 0.045) * 2.0 + fbm(x * 0.16, z * 0.16) * 0.45
  const valley = Math.max(0, d - 7) * 0.07
  return -0.95 + bank * (1.05 + roll * 0.7 + valley)
}

/* Key points of the leaf's journey. */
export const LEAF_START = [0.9, 8.35, 9.0]
export const LEAF_LAND_Z = -6
export const LEAF_LAND = [riverX(LEAF_LAND_Z), 0.03, LEAF_LAND_Z]
export const BRANCH_TREE = [5.6, 9.4]

/* Scroll progress milestones (0 → 1 across the cinematic opening). */
export const PHASE = { fallStart: 0.14, fallEnd: 0.42, driftEnd: 0.62, end: 1 }
