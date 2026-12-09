import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { heroState } from './heroState'
import { makeGlowTexture } from './textures'
import { riverX, rng, smoothstep } from './world'

const FOG_FOREST = new THREE.Color('#5f6b4c')
const FOG_GLOW = new THREE.Color('#d8cba3')

/** Sky dome: sage overhead, warm gold toward the distant clearing. */
function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { uGlow: { value: 0 }, uFog: { value: new THREE.Color('#5f6b4c') } },
        vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          uniform float uGlow; uniform vec3 uFog; varying vec3 vDir;
          void main(){
            vec3 top = vec3(0.47,0.54,0.43);
            vec3 hor = vec3(0.86,0.80,0.62);
            vec3 col = mix(hor, top, smoothstep(-0.05, 0.6, vDir.y));
            float sun = pow(max(dot(vDir, normalize(vec3(-0.15,0.25,-1.0))),0.0), 18.0);
            col += vec3(1.0,0.86,0.6) * sun * (0.6 + uGlow);
            col = mix(col, vec3(0.95,0.92,0.84), uGlow * 0.5);
            // haze the horizon into the fog so distant ground melts away
            col = mix(uFog * 1.25, col, smoothstep(-0.02, 0.16, vDir.y));
            gl_FragColor = vec4(col,1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  )
  const { scene } = useThree()
  useFrame(() => {
    material.uniforms.uGlow.value = smoothstep(0.5, 0.75, heroState.progress)
    if (scene.fog) material.uniforms.uFog.value.copy(scene.fog.color)
  })
  return <mesh material={material} scale={380}><sphereGeometry args={[1, 32, 16]} /></mesh>
}

/** God rays: soft additive blades of light slanting through the canopy. */
function LightShafts({ count }) {
  const group = useRef()
  const shafts = useMemo(() => {
    const r = rng(31)
    const positions = [
      [-3.5, 9, 4], [5.5, 9, -2], [-1.5, 9, -12], [4, 9, -20], [-5, 9, -28], [2.5, 9, -36], [-3, 9, -44], [5, 9, -52], [0, 9, -60],
    ]
    return positions.slice(0, count).map(([x, y, z], i) => ({
      position: [x + riverX(z) * 0.5, y, z],
      rot: [0.15 + r() * 0.1, r() * Math.PI, -0.35 - r() * 0.2],
      w: 1.6 + r() * 2.4,
      seed: i * 1.7,
    }))
  }, [count])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0.12 } },
        vertexShader: `varying vec2 vUv; varying float vY; void main(){ vUv=uv; vec4 w = modelMatrix*vec4(position,1.0); vY = w.y; gl_Position = projectionMatrix*viewMatrix*w;}`,
        fragmentShader: `
          uniform float uTime; uniform float uOpacity; varying vec2 vUv; varying float vY;
          void main(){
            float across = pow(sin(vUv.x*3.14159), 2.0);
            float along = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
            float shimmer = 0.75 + 0.25 * sin(uTime*0.6 + vUv.x*6.0);
            float ground = smoothstep(0.2, 4.0, vY); // fade before touching ground or water
            gl_FragColor = vec4(vec3(1.0,0.88,0.64) * across * along * shimmer * ground * uOpacity, 1.0);
          }`,
      }),
    [],
  )
  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt
    material.uniforms.uOpacity.value = 0.11 + smoothstep(0.45, 0.7, heroState.progress) * 0.12
  })
  return (
    <group ref={group}>
      {shafts.map((s, i) => (
        <group key={i} position={s.position} rotation={s.rot}>
          <mesh material={material}><planeGeometry args={[s.w, 26]} /></mesh>
          <mesh material={material} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[s.w, 26]} /></mesh>
        </group>
      ))}
    </group>
  )
}

/** Floating motes of dust catching the light. */
function Dust({ count }) {
  const { geometry, material } = useMemo(() => {
    const r = rng(77)
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const z = 14 - r() * 70
      pos.set([riverX(z) + (r() - 0.5) * 16, r() * 10, z], i * 3)
      seed[i] = r() * 100
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 1))
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uMap: { value: makeGlowTexture() }, uScale: { value: 1 } },
      vertexShader: `
        uniform float uTime; uniform float uScale; attribute float seed; varying float vA;
        void main(){
          vec3 p = position;
          p.x += sin(uTime*0.25 + seed) * 0.6;
          p.y += sin(uTime*0.18 + seed*1.3) * 0.5;
          p.z += cos(uTime*0.2 + seed*0.7) * 0.4;
          vec4 mv = modelViewMatrix * vec4(p,1.0);
          gl_Position = projectionMatrix * mv;
          float d = -mv.z;
          gl_PointSize = uScale * (26.0 / d) * (0.6 + 0.4*sin(seed));
          vA = (1.0 - smoothstep(4.0, 32.0, d)) * smoothstep(0.3, 1.5, d) * (0.55 + 0.45*sin(uTime*0.8 + seed*3.0));
        }`,
      fragmentShader: `uniform sampler2D uMap; varying float vA; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(t.rgb, t.a * vA * 0.8); }`,
    })
    return { geometry: g, material: m }
  }, [count])
  const { gl } = useThree()
  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt
    material.uniforms.uScale.value = gl.getPixelRatio() * (window.innerHeight / 900) * 10
  })
  return <points geometry={geometry} material={material} frustumCulled={false} />
}

/** Fog and light that warm up as the forest opens toward the clearing. */
function Mood() {
  const { scene } = useThree()
  const hemi = useRef()
  const sun = useRef()
  useFrame(() => {
    const p = heroState.progress
    const glow = smoothstep(0.5, 0.78, p)
    if (scene.fog) {
      scene.fog.color.copy(FOG_FOREST).lerp(FOG_GLOW, glow)
      scene.fog.density = 0.034 - glow * 0.008
    }
    if (hemi.current) hemi.current.intensity = 1.25 + glow * 1.1
    if (sun.current) sun.current.intensity = 2.3 + glow * 1.6
  })
  return (
    <>
      <fogExp2 attach="fog" args={['#5f6b4c', 0.034]} />
      <hemisphereLight ref={hemi} args={['#e3e3c4', '#2c2a1a', 1.25]} />
      <directionalLight ref={sun} color="#ffd9a0" intensity={2.3} position={[-12, 30, -40]} />
      <directionalLight color="#b9c9a6" intensity={0.5} position={[10, 12, 20]} />
    </>
  )
}

export default function Atmosphere({ quality }) {
  return (
    <>
      <Mood />
      <Sky />
      <LightShafts count={quality.shafts} />
      <Dust count={quality.dust} />
    </>
  )
}
