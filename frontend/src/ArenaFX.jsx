import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// sweeping light beams and rising sparks in front of the arena wall
const SPARKS = Array.from({ length: 60 }, (_, i) => [((i * 37) % 80) / 10 - 4, (i * 53) % 40 / 10 - 1, -17.6 + (i % 7) * 0.12])
export default function ArenaFX() {
  const beams = useRef([]), sparks = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    beams.current.forEach((b, i) => { b.rotation.z = Math.sin(t * 0.7 + i * 1.7) * 0.45 })
    sparks.current.children.forEach((s, i) => { s.position.y = ((SPARKS[i][1] + 1 + t * (0.2 + (i % 5) * 0.06)) % 4) - 1 })
  })
  return (<>
    {['#ffb547', '#8b5cff', '#2ce6a8', '#ff5d8f'].map((c, i) => <group key={c} ref={m => (beams.current[i] = m)} position={[-3 + i * 2, 3, -18.1]}>
      <mesh position={[0, -2, 0]}><coneGeometry args={[0.55, 4, 24, 1, true]} /><meshBasicMaterial color={c} transparent opacity={0.13} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh></group>)}
    <group ref={sparks}>{SPARKS.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.018, 8, 8]} /><meshBasicMaterial color={i % 2 ? '#ffd27a' : '#b9a1ff'} /></mesh>)}</group>
  </>)
}
