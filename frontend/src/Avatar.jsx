import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { look } from './look'
import { demoPose } from './Guide'

// MediaPipe indices. 33 = neck, 34 = hip centre (computed).
const IDLE = { 0: [0, .68], 11: [.2, .45], 12: [-.2, .45], 13: [.32, .18], 14: [-.32, .18], 15: [.38, -.08], 16: [-.38, -.08],
  23: [.12, 0], 24: [-.12, 0], 25: [.15, -.45], 26: [-.15, -.45], 27: [.17, -.9], 28: [-.17, -.9] }
const BONES = [[11, 13, .06], [13, 15, .045], [12, 14, .06], [14, 16, .045], [23, 25, .085], [25, 27, .06],
  [24, 26, .085], [26, 28, .06], [11, 12, .07], [23, 24, .08], [33, 34, .13], [33, 0, .045]]
const JOINTS = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]
const UP = new THREE.Vector3(0, 1, 0)

export function Rig({ female, pose, demo }) {
  const bones = useRef([]), joints = useRef([]), head = useRef(), group = useRef()
  const pts = useRef(Array.from({ length: 35 }, () => new THREE.Vector3()))
  useFrame(({ clock }, dt) => {
    const live = demo ? demoPose(demo, performance.now()) : pose?.current, p = pts.current, ease = Math.min(1, dt * 18)
    Object.keys(IDLE).forEach(i => {
      const t = live ? new THREE.Vector3(live[i].x, -live[i].y, -live[i].z)
        : new THREE.Vector3(IDLE[i][0] * (female && (i == 11 || i == 12) ? .85 : 1), IDLE[i][1] + (i < 23 ? Math.sin(clock.elapsedTime * 2) * .012 : 0), 0)
      p[i].lerp(t, ease)
    })
    p[33].addVectors(p[11], p[12]).multiplyScalar(.5); p[34].addVectors(p[23], p[24]).multiplyScalar(.5)
    BONES.forEach(([a, b], i) => {
      const m = bones.current[i], d = p[b].clone().sub(p[a])
      m.position.copy(p[a]).addScaledVector(d, .5); m.scale.y = d.length()
      m.quaternion.setFromUnitVectors(UP, d.normalize())
    })
    JOINTS.forEach((j, i) => joints.current[i].position.copy(p[j]))
    head.current.position.copy(p[0])
    group.current.position.y = -.95 - Math.min(p[27].y, p[28].y, p[15].y, p[16].y) // keep on the floor
    group.current.rotation.y = demo ? -.35 : live ? 0 : Math.sin(clock.elapsedTime * .5) * .45
  })
  const paint = c => <meshStandardMaterial color={c} roughness={.55} />
  // bone order: arms 0-3, thighs 4 and 6, shins 5 and 7, shoulders 8, hips 9, torso 10, neck 11
  const cloth = i => [0, 2, 8, 10].includes(i) ? look.top : [4, 6, 9].includes(i) ? look.bottom : look.skin
  const grow = i => [0, 2, 8].includes(i) ? look.bulk ** 1.6 : i === 11 ? 1 : look.bulk
  return (<>
    <group ref={group}>
      {BONES.map(([, , r], i) => <mesh key={i} ref={m => bones.current[i] = m}><cylinderGeometry args={[(female ? r * .85 : r) * grow(i), (female ? r * .7 : r * .85) * grow(i), 1, 16]} />{paint(cloth(i))}</mesh>)}
      {JOINTS.map((j, i) => <mesh key={j} ref={m => joints.current[i] = m}><sphereGeometry args={[.055 * (i < 4 ? look.bulk ** 1.6 : look.bulk), 16, 16]} />{paint(i < 2 ? look.top : i === 6 || i === 7 ? look.bottom : look.skin)}</mesh>)}
      <mesh ref={head}><sphereGeometry args={[.13, 32, 32]} />{paint(look.skin)}
        {look.band && <mesh position={[0, .055, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.115, .02, 8, 32]} />{paint(look.band)}</mesh>}</mesh>
    </group>
    <mesh position={[0, -.98, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[.55, .6, 64]} /><meshBasicMaterial color="#ffc44d" /></mesh>
  </>)
}

export default function Avatar({ gender, pose, demo }) {
  return (
    <Canvas camera={{ position: [0, .35, 2.7], fov: 45 }} onCreated={({ camera }) => camera.lookAt(0, -.15, 0)} aria-label={`${gender} avatar`}>
      <ambientLight intensity={.6} /><directionalLight position={[2, 3, 4]} intensity={2} /><pointLight position={[-2, 1, -1]} color="#8b5cff" intensity={8} />
      <Rig female={gender === 'female'} pose={pose} demo={demo} />
    </Canvas>)
}
