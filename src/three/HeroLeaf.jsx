import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { heroState } from './heroState'
import { leafPose } from './journey'
import { makeHeroLeafTexture } from './textures'

/**
 * The hero leaf — built from code: an ovate blade with a drip tip, curled
 * along its midrib and cupped across its width, on a short stem.
 */
function buildLeafGeometry(length = 0.62, width = 0.34) {
  const segL = 28, segW = 10
  const positions = [], uvs = [], indices = []
  for (let i = 0; i <= segL; i++) {
    const u = i / segL
    const w = width * 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.82)), 0.85) * (1 - 0.22 * u)
    for (let j = 0; j <= segW; j++) {
      const v = (j / segW) * 2 - 1
      const x = v * w
      const y = u * length
      const z = 0.16 * length * u * u + 0.18 * width * v * v - 0.03 * Math.sin(u * Math.PI * 3) * v * v
      positions.push(x, y, z)
      uvs.push(j / segW, u)
    }
  }
  for (let i = 0; i < segL; i++) {
    for (let j = 0; j < segW; j++) {
      const a = i * (segW + 1) + j
      const b = a + segW + 1
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export default function HeroLeaf() {
  const group = useRef()
  const time = useRef(0)
  const geometry = useMemo(() => buildLeafGeometry(), [])
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: makeHeroLeafTexture(),
        side: THREE.DoubleSide,
        roughness: 0.5,
        metalness: 0.02,
        emissive: new THREE.Color('#4a5420'),
        emissiveIntensity: 0.55,
      }),
    [],
  )
  const pos = useMemo(() => new THREE.Vector3(), [])
  const quat = useMemo(() => new THREE.Quaternion(), [])

  useFrame((_, dt) => {
    time.current += Math.min(dt, 0.05)
    leafPose(heroState.progress, time.current, pos, quat)
    group.current.position.copy(pos)
    group.current.quaternion.copy(quat)
  })

  return (
    <group ref={group}>
      {/* stem sits at the origin so the leaf pivots from where it hangs */}
      <mesh geometry={geometry} material={material} position={[0, 0.07, 0]} />
      <mesh position={[0, 0.035, 0]}>
        <cylinderGeometry args={[0.006, 0.009, 0.075, 5]} />
        <meshStandardMaterial color="#6b5a33" roughness={0.8} />
      </mesh>
    </group>
  )
}
