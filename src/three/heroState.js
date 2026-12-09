/**
 * A tiny shared object the scroll system writes to and the 3D scene reads
 * every frame — no React re-renders needed while scrolling.
 */
export const heroState = {
  progress: 0, // 0 → 1 across the cinematic opening
  intro: 0, // 0 → 1 as the opening camera move plays after loading
  pointer: { x: 0, y: 0 }, // -1 → 1, for gentle mouse parallax
}
