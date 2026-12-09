import * as THREE from 'three'
import { LEAF_LAND, LEAF_START, PHASE, clamp01, lerp, riverX, smoothstep } from './world'

/*
 * The choreography of the opening, as pure functions of scroll progress.
 * Because everything is derived from progress (not accumulated over time),
 * scrolling backwards plays the journey perfectly in reverse.
 */
const TAU = Math.PI * 2
const SWINGS = 2.2

const qHang = new THREE.Quaternion()
const qFall = new THREE.Quaternion()
const qFlat = new THREE.Quaternion()
const e = new THREE.Euler()

export function leafPose(p, time, outPos, outQuat) {
  const [sx, sy, sz] = LEAF_START
  const [lx, ly, lz] = LEAF_LAND
  if (p < PHASE.fallStart) {
    // Hanging from the branch, stirring in the breeze; it trembles more as it is about to let go.
    const k = p / PHASE.fallStart
    const tremble = 0.06 + k * k * 0.22
    outPos.set(sx, sy, sz)
    e.set(Math.sin(time * 1.3) * tremble, Math.sin(time * 0.9) * 0.25, Math.PI + Math.sin(time * 1.7) * tremble)
    outQuat.setFromEuler(e)
    return 'hang'
  }
  if (p < PHASE.fallEnd) {
    const f = (p - PHASE.fallStart) / (PHASE.fallEnd - PHASE.fallStart)
    const phi = f * TAU * SWINGS
    const env = Math.sin(Math.PI * f) // swings are widest mid-fall
    // The classic falling-leaf glide: side-to-side swings, slowing at each turn.
    const x = lerp(sx, lx, smoothstep(0, 1, f)) + Math.sin(phi) * 1.05 * env
    const y = lerp(sy, ly, f * f * 0.25 + f * 0.75) + Math.cos(phi * 2) * 0.18 * env
    const z = lerp(sz, lz, smoothstep(0, 1, f))
    outPos.set(x, y, z)
    e.set(0, Math.PI, Math.PI)
    qHang.setFromEuler(e)
    e.set(-1.1 + Math.sin(phi) * 0.45 + Math.sin(time * 5) * 0.05, f * Math.PI * 1.4, Math.cos(phi) * 0.95 + Math.sin(time * 6.3) * 0.06)
    qFall.setFromEuler(e)
    e.set(-Math.PI / 2, f * Math.PI * 1.4, 0)
    qFlat.setFromEuler(e)
    outQuat.copy(qHang).slerp(qFall, smoothstep(0, 0.14, f)).slerp(qFlat, smoothstep(0.82, 1, f))
    return 'fall'
  }
  // Drifting on the river.
  const d = clamp01((p - PHASE.fallEnd) / (PHASE.end - PHASE.fallEnd))
  const z = lz - d * 30
  outPos.set(riverX(z) + Math.sin(time * 0.6) * 0.05, ly + Math.sin(time * 1.4) * 0.012, z)
  e.set(-Math.PI / 2 + Math.sin(time * 1.2) * 0.04, Math.PI * 1.4 + d * 1.2 + Math.sin(time * 0.4) * 0.1, Math.sin(time * 0.9) * 0.04)
  outQuat.setFromEuler(e)
  return 'drift'
}

const tmpQ = new THREE.Quaternion()
const leafPos = new THREE.Vector3()

/** Where the camera wants to be, and what it wants to look at, for a given progress. */
export function cameraTarget(p, time, outPos, outLook, aspect = 1.6) {
  // On tall (portrait) screens keep the leaf nearer the centre.
  const side = aspect < 1 ? 0.15 : 1
  leafPose(p, time, leafPos, tmpQ)
  const [sx, sy, sz] = LEAF_START
  if (p < PHASE.fallStart) {
    const k = p / PHASE.fallStart
    outPos.set(sx - 0.35 * side + k * 0.3, sy + 0.42 - k * 0.08, sz + 3.3 - k * 0.7)
    outLook.set(sx - 1.05 * side + k * 0.6 * side, sy - 0.12, sz)
    return
  }
  if (p < PHASE.fallEnd) {
    const f = (p - PHASE.fallStart) / (PHASE.fallEnd - PHASE.fallStart)
    // Follow just behind and above the leaf, settling lower as it nears the water.
    const cz = leafPos.z + lerp(2.8, 2.6, f)
    const cx = lerp(lerp(sx, leafPos.x, 0.82) + 0.5, riverX(cz) + 0.5, smoothstep(0.65, 1, f))
    outPos.set(cx, leafPos.y + lerp(0.45, 0.95, f), cz)
    outLook.set(lerp(leafPos.x, riverX(leafPos.z - 2), 0.15), leafPos.y - 0.15 * f, leafPos.z - 0.6 * f)
    return
  }
  if (p < PHASE.driftEnd) {
    const d = (p - PHASE.fallEnd) / (PHASE.driftEnd - PHASE.fallEnd)
    const cz = leafPos.z + 2.6 + d * 1.9
    const follow = smoothstep(0.55, 1, d)
    outPos.set(lerp(leafPos.x + 0.3 * (1 - d), riverX(cz), follow), 0.98 + d * 0.6, cz)
    outLook.set(lerp(leafPos.x, riverX(leafPos.z - 6), follow), d * 0.5, leafPos.z - 0.6 - 6 * d)
    return
  }
  // Rise gently and glide down the river toward the light.
  const t = (p - PHASE.driftEnd) / (1 - PHASE.driftEnd)
  const startZ = -6 - ((PHASE.driftEnd - PHASE.fallEnd) / (1 - PHASE.fallEnd)) * 30 + 4.5
  const cz = lerp(startZ, -70, smoothstep(0, 1, t))
  outPos.set(riverX(cz), 1.58 + t * 1.6, cz)
  outLook.set(riverX(cz - 10), 0.8 + t * 1.8, cz - 12)
}

