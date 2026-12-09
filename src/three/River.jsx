import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { heroState } from './heroState'
import { LEAF_LAND, PHASE, RIVER_HALF, riverX } from './world'

const vertex = /* glsl */ `
  #include <fog_pars_vertex>
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const fragment = /* glsl */ `
  #include <fog_pars_fragment>
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uSky;
  uniform vec3 uTrees;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  uniform vec3 uRipple; // x, z, strength
  uniform float uRippleAge;
  varying vec2 vUv;
  varying vec3 vWorld;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  void main() {
    vec2 p = vWorld.xz;
    float n1 = noise(p * vec2(0.9, 0.32) + vec2(0.0, uTime * 0.42));
    float n2 = noise(p * vec2(2.6, 1.1) + vec2(uTime * 0.12, uTime * 0.8));
    float n3 = noise(p * vec2(6.0, 3.0) + vec2(-uTime * 0.2, uTime * 1.3));
    vec3 N = normalize(vec3((n1 - 0.5) * 0.2 + (n2 - 0.5) * 0.13 + (n3 - 0.5) * 0.06, 1.0, (n2 - 0.5) * 0.18 + (n3 - 0.5) * 0.07));

    // Rings spreading from where the leaf touches the water.
    vec2 dv = p - uRipple.xy;
    float rd = length(dv);
    float age = uRippleAge;
    float front = age * 1.4;
    float ring = sin(rd * 13.0 - age * 6.0) * exp(-rd * 0.9) * (1.0 - smoothstep(front - 0.6, front + 0.3, rd)) * exp(-age * 0.45) * uRipple.z;
    N.xz += normalize(dv + 1e-4) * ring * 0.55;
    N = normalize(N);

    vec3 V = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    float edge = abs(vUv.x - 0.5) * 2.0;
    vec3 col = mix(uDeep, uShallow, smoothstep(0.4, 1.0, edge) * 0.6 + n1 * 0.08);
    vec3 R = reflect(-V, N);
    // Low angles mirror the dark tree line; ripples tilted up catch the sky.
    // Directly overhead is canopy again, so only the bright band between trees and horizon glows.
    float skyBand = smoothstep(0.0, 0.08, R.y) * (1.0 - smoothstep(0.1, 0.35, R.y));
    // Mostly a dark mirror of the forest, with a soft silver sheen at glancing angles.
    vec3 refl = mix(uTrees, uSky, 0.06 + skyBand * 0.38 + smoothstep(0.72, 0.95, n2) * 0.12);
    col = mix(col, refl, clamp(0.08 + fres * 0.75, 0.0, 0.8));
    // Tight sparkles of sunlight rather than a broad glare.
    float n4 = noise(p * vec2(16.0, 9.0) + vec2(uTime * 0.6, uTime * 1.9));
    vec3 Ns = normalize(N + vec3((n4 - 0.5) * 0.3, 0.0, (n4 - 0.5) * 0.3));
    vec3 Rs = reflect(-V, Ns);
    float spec = pow(max(dot(Rs, normalize(uSunDir)), 0.0), 1400.0);
    col += uSun * spec * 1.25;
    col += uSky * smoothstep(0.78, 0.98, n2) * 0.05;
    float alpha = (1.0 - smoothstep(0.86, 1.0, edge)) * 0.94;
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

export default function River() {
  const geometry = useMemo(() => {
    const positions = []
    const uvs = []
    const indices = []
    const half = RIVER_HALF + 0.9
    let i = 0
    for (let z = 26; z >= -118; z -= 0.6, i++) {
      const x = riverX(z)
      positions.push(x - half, 0, z, x + half, 0, z)
      uvs.push(0, z * 0.1, 1, z * 0.1)
      if (i > 0) {
        const a = (i - 1) * 2
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    return g
  }, [])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        fog: true,
        uniforms: THREE.UniformsUtils.merge([
          THREE.UniformsLib.fog,
          {
            uTime: { value: 0 },
            uDeep: { value: new THREE.Color('#0f241f') },
            uShallow: { value: new THREE.Color('#2c4a3b') },
            uSky: { value: new THREE.Color('#cfc7a2') },
            uTrees: { value: new THREE.Color('#1a2a19') },
            uSun: { value: new THREE.Color('#ffe2ad') },
            uSunDir: { value: new THREE.Vector3(-0.15, 0.32, -1) },
            uRipple: { value: new THREE.Vector3(LEAF_LAND[0], LEAF_LAND[2], 0) },
            uRippleAge: { value: 0 },
          },
        ]),
      }),
    [],
  )

  useFrame((_, dt) => {
    const u = material.uniforms
    u.uTime.value += Math.min(dt, 0.05)
    const p = heroState.progress
    // Ripples are driven by scroll so they replay correctly when scrolling back.
    const age = (p - PHASE.fallEnd) * 40 + 0.2
    u.uRippleAge.value = Math.max(0, age)
    u.uRipple.value.z = p > PHASE.fallEnd - 0.005 ? 1 : 0
  })

  return <mesh geometry={geometry} material={material} position={[0, 0.0, 0]} renderOrder={2} />
}
