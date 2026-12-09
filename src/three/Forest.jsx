import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { makeFernTexture, makeFoliageTexture } from './textures'
import { BRANCH_TREE, LEAF_START, RIVER_HALF, fbm, riverX, rng, smoothstep, terrainHeight } from './world'

/* Adds a gentle wind sway to instanced foliage, keyed to each instance's position. */
function withWind(material, uniforms, strength = 1) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
          vec3 ip = vec3(0.0);
        #endif
        float sway = sin(uTime * 1.1 + ip.x * 0.31 + ip.z * 0.23) * 0.07 + sin(uTime * 2.3 + ip.y * 1.7) * 0.035;
        float h = position.y + 0.5;
        transformed.x += sway * h * ${strength.toFixed(2)};
        transformed.z += sway * 0.6 * h * ${strength.toFixed(2)};`,
      )
  }
  return material
}

function Terrain({ segs }) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(240, 240, segs, segs)
    g.rotateX(-Math.PI / 2)
    g.translate(0, 0, -40)
    const pos = g.attributes.position
    const colors = new Float32Array(pos.count * 3)
    const moss = new THREE.Color('#33461f')
    const deep = new THREE.Color('#1f2c17')
    const bank = new THREE.Color('#4a4a30')
    const sun = new THREE.Color('#5d6a2f')
    const c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      const y = terrainHeight(x, z)
      pos.setY(i, y)
      const d = Math.abs(x - riverX(z))
      const n = fbm(x * 0.2, z * 0.2)
      c.copy(deep).lerp(moss, n)
      c.lerp(sun, smoothstep(0.6, 0.85, fbm(x * 0.06 + 4, z * 0.06)) * 0.6)
      c.lerp(bank, 1 - smoothstep(RIVER_HALF, RIVER_HALF + 2.5, d))
      colors.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    g.computeVertexNormals()
    return g
  }, [segs])
  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial vertexColors />
    </mesh>
  )
}

/** Plans every tree, canopy card and fern once, deterministically. */
function usePlan(q) {
  return useMemo(() => {
    const r = rng(2024)
    const trees = []
    // The tree whose branch holds the hero leaf.
    trees.push({ x: BRANCH_TREE[0], z: BRANCH_TREE[1], h: 19, rad: 0.55, crownY: 12.5, crownR: 4.2, w: 3 })
    let guard = 0
    while (trees.length < q.trees && guard++ < 20000) {
      const z = -115 + r() * 150
      const x = (r() - 0.5) * 92
      const d = Math.abs(x - riverX(z))
      if (d < RIVER_HALF + 2.4) continue
      if (Math.hypot(x + 0.4, z - 13.8) < 3.5) continue // keep the opening camera clear
      if (z > 4 && z < 16 && Math.abs(x - 0.9) < 3.2) continue // keep the leaf's fall clear
      // denser near the river, sparser far away
      if (r() > 1.15 - smoothstep(4, 40, d)) continue
      const h = 12 + r() * 11
      trees.push({ x, z, h, rad: 0.25 + r() * 0.4, crownY: h * (0.62 + r() * 0.18), crownR: 2.6 + r() * 2.6, w: 1 / (1 + d / 14) })
    }

    // Canopy cards, weighted toward trees near the journey.
    const wSum = trees.reduce((s, t) => s + t.w, 0)
    const leaves = []
    for (const t of trees) {
      const n = Math.round((t.w / wSum) * q.leaves * 0.82)
      for (let i = 0; i < n; i++) {
        const u = r() * Math.PI * 2
        const v = Math.acos(2 * r() - 1)
        const rr = Math.cbrt(r()) * t.crownR
        leaves.push({
          x: t.x + Math.sin(v) * Math.cos(u) * rr,
          y: t.crownY + Math.cos(v) * rr * 0.75 + (t.h - t.crownY) * 0.25,
          z: t.z + Math.sin(v) * Math.sin(u) * rr,
          s: 1.1 + r() * 1.2,
        })
      }
    }
    // Foliage around the hero branch, framed so it never hides the leaf.
    for (let i = 0; i < 120; i++) {
      const a = r()
      leaves.push({
        x: LEAF_START[0] + 1.2 + a * 4 + (r() - 0.5) * 1.2,
        y: LEAF_START[1] + 0.6 + r() * 2.2,
        z: LEAF_START[2] - 0.6 + (r() - 0.5) * 2.4,
        s: 0.8 + r() * 0.9,
      })
    }
    // Low shrubs along the river banks.
    const shrubCount = Math.round(q.leaves * 0.18)
    for (let i = 0; i < shrubCount; i++) {
      const z = -100 + r() * 128
      const side = r() > 0.5 ? 1 : -1
      const x = riverX(z) + side * (RIVER_HALF + 0.6 + r() * 9)
      leaves.push({ x, y: terrainHeight(x, z) + 0.2 + r() * 1.1, z, s: 0.7 + r() * 0.9 })
    }

    const ferns = []
    for (let i = 0; i < q.ferns; i++) {
      const z = -100 + r() * 130
      const side = r() > 0.5 ? 1 : -1
      const d = RIVER_HALF + 0.2 + Math.pow(r(), 1.6) * 16
      const x = riverX(z) + side * d
      ferns.push({ x, y: terrainHeight(x, z) - 0.05, z, s: 0.6 + r() * 0.9, ry: r() * Math.PI })
    }
    return { trees, leaves, ferns }
  }, [q])
}

function Trunks({ trees }) {
  const ref = useRef()
  const geometry = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.55, 1, 1, 7, 4)
    g.translate(0, 0.5, 0)
    return g
  }, [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
    const c = new THREE.Color()
    const r = rng(99)
    trees.forEach((t, i) => {
      e.set((r() - 0.5) * 0.06, r() * Math.PI, (r() - 0.5) * 0.06)
      q.setFromEuler(e)
      m.compose(new THREE.Vector3(t.x, terrainHeight(t.x, t.z) - 0.3, t.z), q, new THREE.Vector3(t.rad, t.h, t.rad))
      ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, c.set('#3d3428').lerp(new THREE.Color('#2a2f22'), r()))
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [trees])
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, trees.length]} frustumCulled={false}>
      <meshLambertMaterial />
    </instancedMesh>
  )
}

function Foliage({ leaves, uniforms }) {
  const ref = useRef()
  const material = useMemo(() => {
    const m = new THREE.MeshLambertMaterial({
      map: makeFoliageTexture(),
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      emissive: new THREE.Color('#1b2a10'),
    })
    return withWind(m, uniforms, 1)
  }, [uniforms])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3()
    const c = new THREE.Color()
    const r = rng(5)
    const tints = ['#ffffff', '#e8f0c8', '#c9d6a8', '#f1e6b8', '#b8c79a']
    leaves.forEach((l, i) => {
      e.set(r() * Math.PI, r() * Math.PI, r() * Math.PI)
      q.setFromEuler(e)
      p.set(l.x, l.y, l.z)
      s.setScalar(l.s)
      m.compose(p, q, s)
      ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, c.set(tints[Math.floor(r() * tints.length)]))
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [leaves])
  return <instancedMesh ref={ref} args={[undefined, material, leaves.length]} frustumCulled={false}><planeGeometry args={[1, 1]} /></instancedMesh>
}

function Ferns({ ferns, uniforms }) {
  const ref = useRef()
  const geometry = useMemo(() => {
    const a = new THREE.PlaneGeometry(1.6, 1.4)
    a.translate(0, 0.7, 0)
    const b = a.clone().rotateY(Math.PI / 2)
    return mergeGeometries([a, b])
  }, [])
  const material = useMemo(
    () => withWind(new THREE.MeshLambertMaterial({ map: makeFernTexture(), alphaTest: 0.4, side: THREE.DoubleSide, emissive: new THREE.Color('#14200c') }), uniforms, 0.6),
    [uniforms],
  )
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
    ferns.forEach((f, i) => {
      e.set(0, f.ry, 0)
      q.setFromEuler(e)
      m.compose(new THREE.Vector3(f.x, f.y, f.z), q, new THREE.Vector3(f.s, f.s, f.s))
      ref.current.setMatrixAt(i, m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [ferns])
  return <instancedMesh ref={ref} args={[geometry, material, ferns.length]} frustumCulled={false} />
}

/** The branch the hero leaf hangs from, reaching out of the canopy. */
function HeroBranch() {
  const geometry = useMemo(() => {
    const [sx, sy, sz] = LEAF_START
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(BRANCH_TREE[0] - 0.2, 7.1, BRANCH_TREE[1]),
      new THREE.Vector3(3.6, 7.9, 9.3),
      new THREE.Vector3(2.1, 8.55, 9.05),
      new THREE.Vector3(sx + 0.05, sy + 0.12, sz),
    ])
    const tube = new THREE.TubeGeometry(curve, 40, 0.07, 6, false)
    // taper toward the tip
    const pos = tube.attributes.position
    const pts = curve.getSpacedPoints(40)
    for (let i = 0; i < pos.count; i++) {
      const seg = Math.floor(i / 7)
      const t = seg / 40
      const center = pts[Math.min(seg, 40)]
      const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(center).multiplyScalar(1.6 - t * 1.35)
      pos.setXYZ(i, center.x + v.x, center.y + v.y, center.z + v.z)
    }
    tube.computeVertexNormals()
    return tube
  }, [])
  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial color="#3b3226" />
    </mesh>
  )
}

export default function Forest({ quality }) {
  const plan = usePlan(quality)
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  useFrame((_, dt) => {
    uniforms.uTime.value += Math.min(dt, 0.05)
  })
  return (
    <group>
      <Terrain segs={quality.terrainSegs} />
      <Trunks trees={plan.trees} />
      <Foliage leaves={plan.leaves} uniforms={uniforms} />
      <Ferns ferns={plan.ferns} uniforms={uniforms} />
      <HeroBranch />
    </group>
  )
}
