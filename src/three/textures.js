import * as THREE from 'three'
import { rng } from './world'

/*
 * All textures are painted in code at load time — no downloads, no licences
 * to worry about, and they stay tiny.
 */
function canvasTexture(canvas, { repeat = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

function leafPath(ctx, len, width) {
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(width, -len * 0.2, width * 0.9, -len * 0.75, 0, -len)
  ctx.bezierCurveTo(-width * 0.9, -len * 0.75, -width, -len * 0.2, 0, 0)
  ctx.closePath()
}

/** A sprig of overlapping leaves, used for every canopy card. */
export function makeFoliageTexture(size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  const r = rng(7)
  const palette = ['#2f4a26', '#3b5a2c', '#4a6b31', '#5b7a35', '#2a4022', '#6e8a3c']
  const count = 22
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2
    const dist = size * (0.08 + r() * 0.3)
    const x = size / 2 + Math.cos(a) * dist
    const y = size / 2 + Math.sin(a) * dist
    const len = size * (0.16 + r() * 0.14)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a + Math.PI / 2 + (r() - 0.5) * 0.9)
    const g = ctx.createLinearGradient(0, 0, 0, -len)
    const col = palette[Math.floor(r() * palette.length)]
    g.addColorStop(0, col)
    g.addColorStop(1, palette[Math.floor(r() * palette.length)])
    ctx.fillStyle = g
    leafPath(ctx, len, len * (0.32 + r() * 0.12))
    ctx.fill()
    ctx.strokeStyle = 'rgba(210,220,160,0.28)'
    ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -len * 0.92); ctx.stroke()
    ctx.restore()
  }
  return canvasTexture(c)
}

/** Fern fronds for the forest floor and river banks. */
export function makeFernTexture(size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  const r = rng(11)
  for (let f = 0; f < 5; f++) {
    const lean = (f - 2) * 0.32 + (r() - 0.5) * 0.15
    const len = size * (0.7 + r() * 0.25)
    const steps = 18
    let px = size / 2, py = size
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      const nx = size / 2 + Math.sin(lean) * len * t + lean * t * t * size * 0.25
      const ny = size - Math.cos(lean * 0.6) * len * t
      ctx.strokeStyle = '#3c5a2a'
      ctx.lineWidth = 2 * (1 - t) + 0.5
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke()
      const leaflet = size * 0.11 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.05))
      for (const side of [-1, 1]) {
        ctx.save()
        ctx.translate(nx, ny)
        ctx.rotate(lean + side * 1.15)
        ctx.fillStyle = s % 2 ? '#56773a' : '#4a6a33'
        leafPath(ctx, leaflet, leaflet * 0.32)
        ctx.fill()
        ctx.restore()
      }
      px = nx; py = ny
    }
  }
  return canvasTexture(c)
}

/** The hero leaf: green at the stem, ripening to Aged Brass at the tip. */
export function makeHeroLeafTexture() {
  const w = 256, h = 512
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const ctx = c.getContext('2d')
  // v (canvas y) runs from tip (top) to stem (bottom) — matches geometry UVs.
  const g = ctx.createLinearGradient(0, h, 0, 0)
  g.addColorStop(0, '#3f6a33')
  g.addColorStop(0.45, '#5f8a3a')
  g.addColorStop(0.78, '#9a9a4a')
  g.addColorStop(1, '#c19a55')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  // soft brass blush along the edges
  const edge = ctx.createLinearGradient(0, 0, w, 0)
  edge.addColorStop(0, 'rgba(179,149,97,0.55)')
  edge.addColorStop(0.18, 'rgba(179,149,97,0)')
  edge.addColorStop(0.82, 'rgba(179,149,97,0)')
  edge.addColorStop(1, 'rgba(179,149,97,0.55)')
  ctx.fillStyle = edge
  ctx.fillRect(0, 0, w, h)
  // veins
  ctx.strokeStyle = 'rgba(236,228,180,0.75)'
  ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(w / 2, h); ctx.lineTo(w / 2, 6); ctx.stroke()
  ctx.lineWidth = 1.4
  ctx.strokeStyle = 'rgba(236,228,180,0.42)'
  for (let i = 1; i < 11; i++) {
    const y = h - (i / 11) * h * 0.95
    for (const s of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(w / 2, y)
      ctx.quadraticCurveTo(w / 2 + s * w * 0.22, y - 26, w / 2 + s * w * 0.48, y - 64)
      ctx.stroke()
    }
  }
  // fine speckle for organic texture
  const r = rng(3)
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = `rgba(${r() > 0.5 ? '20,40,20' : '230,220,170'},${r() * 0.06})`
    ctx.fillRect(r() * w, r() * h, 2, 2)
  }
  return canvasTexture(c)
}

/** Soft round sprite for floating dust in the light. */
export function makeGlowTexture(size = 64) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,240,205,1)')
  g.addColorStop(0.35, 'rgba(255,225,170,0.45)')
  g.addColorStop(1, 'rgba(255,220,160,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return canvasTexture(c)
}
