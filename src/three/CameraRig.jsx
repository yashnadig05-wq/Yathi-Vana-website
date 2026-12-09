import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { heroState } from './heroState'
import { cameraTarget } from './journey'

/**
 * Moves the camera along the journey with cinematic damping, plus a
 * slow push-in after loading and a gentle response to the mouse.
 */
export default function CameraRig() {
  const { camera, size } = useThree()
  const desired = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const currentLook = useRef(null)
  const time = useRef(0)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    time.current += dt
    cameraTarget(heroState.progress, time.current, desired, look, size.width / size.height)

    // Opening push-in: start further back and higher, then settle.
    const intro = 1 - heroState.intro
    const ease = intro * intro
    desired.x += ease * -1.5
    desired.y += ease * 1.6
    desired.z += ease * 6.5

    // Breathing + mouse parallax.
    desired.x += heroState.pointer.x * 0.32 + Math.sin(time.current * 0.35) * 0.04
    desired.y += heroState.pointer.y * 0.18 + Math.sin(time.current * 0.5) * 0.03

    // Portrait screens: step back a little so the leaf stays in frame.
    const portrait = size.width < size.height
    if (portrait) desired.z += 0.9

    if (!currentLook.current) {
      currentLook.current = look.clone()
      camera.position.copy(desired)
    }
    const k = 1 - Math.exp(-dt * 3.4)
    camera.position.lerp(desired, k)
    currentLook.current.lerp(look, 1 - Math.exp(-dt * 4.2))
    camera.lookAt(currentLook.current)
  })
  return null
}
