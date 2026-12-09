import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import Forest from './Forest'
import River from './River'
import Atmosphere from './Atmosphere'
import HeroLeaf from './HeroLeaf'
import CameraRig from './CameraRig'
import { TIERS } from './quality'

/** Tells the page the scene has really drawn a few frames (used by the loader). */
function ReadySignal({ onReady }) {
  const frames = useRef(0)
  const done = useRef(false)
  useFrame(() => {
    if (done.current) return
    frames.current += 1
    if (frames.current > 3) {
      done.current = true
      onReady?.()
    }
  })
  return null
}

/**
 * The real-time forest behind the cinematic opening.
 * `active` pauses all rendering when the opening is off-screen (saves battery).
 */
export default function ForestExperience({ tier, active, onReady, onContextLost }) {
  const quality = TIERS[tier] ?? TIERS.medium
  const [dpr, setDpr] = useState(quality.dpr[1])
  const canvasEl = useRef(null)

  useEffect(() => {
    const el = canvasEl.current
    if (!el) return
    const lost = (e) => {
      e.preventDefault()
      onContextLost?.()
    }
    el.addEventListener('webglcontextlost', lost)
    return () => el.removeEventListener('webglcontextlost', lost)
  }, [onContextLost])

  return (
    <Canvas
      ref={canvasEl}
      className="!absolute inset-0"
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      gl={{ antialias: quality.antialias, powerPreference: 'high-performance', alpha: false, stencil: false }}
      camera={{ fov: 42, near: 0.05, far: 500, position: [0, 10, 20] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
        gl.setClearColor('#5f6b4c')
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor
        bounds={() => [38, 60]}
        flipflops={3}
        onDecline={() => setDpr((d) => Math.max(0.75, +(d - 0.25).toFixed(2)))}
        onIncline={() => setDpr((d) => Math.min(quality.dpr[1], +(d + 0.15).toFixed(2)))}
      />
      <Suspense fallback={null}>
        <Atmosphere quality={quality} />
        <Forest quality={quality} />
        <River />
        <HeroLeaf />
        <CameraRig />
        <ReadySignal onReady={onReady} />
      </Suspense>
    </Canvas>
  )
}
