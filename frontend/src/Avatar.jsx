import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { look } from './look'
import { demoPose } from './Guide'

// Roblox / Snapchat Bitmoji-inspired stylized 3D athlete rig with dynamic muscle scaling & speaking animation
const IDLE = {
  0: [0, 0.72], 11: [0.22, 0.45], 12: [-0.22, 0.45],
  13: [0.32, 0.18], 14: [-0.32, 0.18], 15: [0.34, -0.08], 16: [-0.34, -0.08],
  23: [0.12, -0.02], 24: [-0.12, -0.02], 25: [0.13, -0.45], 26: [-0.13, -0.45],
  27: [0.14, -0.9], 28: [-0.14, -0.9],
}
const BONES = [
  [11, 13, 0.068], [13, 15, 0.056], [12, 14, 0.068], [14, 16, 0.056],
  [23, 25, 0.088], [25, 27, 0.068], [24, 26, 0.088], [26, 28, 0.068],
  [11, 12, 0.072], [23, 24, 0.086], [33, 34, 0.148], [33, 0, 0.052],
]
const JOINTS = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]
const UP = new THREE.Vector3(0, 1, 0)

export function Rig({ female, pose, demo, style, variant = 'athlete', speaking = false, phaseOffset = 0 }) {
  const L = { ...look, ...style }
  const isDoc = variant === 'doctor'
  const isCoach = variant === 'coach'
  const topColor = isDoc ? '#f4f7fb' : isCoach ? '#4f46e5' : L.top
  const bottomColor = isDoc ? '#1e293b' : isCoach ? '#0f172a' : L.bottom
  const bandColor = isCoach ? '#ffb547' : isDoc ? '' : L.band
  const muscle = isDoc ? 1.0 : L.bulk || 1.0

  const bones = useRef([])
  const joints = useRef([])
  const head = useRef()
  const mouth = useRef()
  const group = useRef()
  const skirt = useRef()
  const ends = useRef([])
  const pts = useRef(Array.from({ length: 35 }, () => new THREE.Vector3()))

  useFrame(({ clock }, dt) => {
    const live = demo ? demoPose(demo, performance.now() + phaseOffset * 1000) : pose?.current
    const p = pts.current
    const ease = Math.min(1, dt * 16)
    const tClock = clock.elapsedTime + phaseOffset

    Object.keys(IDLE).forEach(i => {
      const idx = Number(i)
      const breath = idx < 23 ? Math.sin(tClock * 2.1) * 0.01 : 0
      const speakArm = speaking && (idx === 15 || idx === 16) ? Math.sin(tClock * 5.2 + idx) * 0.08 : 0
      const speakLift = speaking && (idx === 15 || idx === 16) ? 0.14 : 0
      const t = live
        ? new THREE.Vector3(live[idx].x, -live[idx].y, -live[idx].z)
        : new THREE.Vector3(
            IDLE[idx][0] * (female && (idx === 11 || idx === 12) ? 0.88 : 1),
            IDLE[idx][1] + breath + speakLift,
            speakArm
          )
      p[idx].lerp(t, ease)
    })

    p[33].addVectors(p[11], p[12]).multiplyScalar(0.5)
    p[34].addVectors(p[23], p[24]).multiplyScalar(0.5)
    if (skirt.current) {
      const up = p[33].clone().sub(p[34]).normalize()
      skirt.current.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up)
      skirt.current.position.copy(p[34]).addScaledVector(up, -0.04)
    }

    BONES.forEach(([a, b], i) => {
      const m = bones.current[i]
      if (!m) return
      const d = p[b].clone().sub(p[a])
      m.position.copy(p[a]).addScaledVector(d, 0.5)
      m.scale.y = Math.max(0.05, d.length())
      m.quaternion.setFromUnitVectors(UP, d.normalize())
    })
    JOINTS.forEach((j, i) => { if (joints.current[i]) joints.current[i].position.copy(p[j]) })
    if (head.current) {
      head.current.position.copy(p[0]).y += 0.06
      head.current.rotation.x = speaking ? Math.sin(tClock * 6) * 0.06 : Math.sin(tClock * 1.4) * 0.025
      head.current.rotation.y = speaking ? Math.sin(tClock * 2.3) * 0.12 : 0
    }
    if (mouth.current) {
      mouth.current.scale.y = speaking ? 0.7 + Math.abs(Math.sin(tClock * 14)) * 1.9 : 0.45
    }
    ;[15, 16, 27, 28].forEach((j, i) => { if (ends.current[i]) ends.current[i].position.copy(p[j]) })
    if (group.current) {
      group.current.position.y = -0.95 - Math.min(p[27].y, p[28].y, p[15].y, p[16].y)
      group.current.rotation.y = demo ? (demo === 'jj' ? 0 : -0.45) : live ? 0 : Math.sin(tClock * 0.45) * 0.32
    }
  })

  // Dynamic clothing & muscle thickness
  const cloth = i => [0, 2, 8, 10].includes(i) ? topColor : [4, 6, 9].includes(i) ? bottomColor : L.skin
  const grow = i => [0, 2, 8, 10].includes(i) ? Math.pow(muscle, 1.32) : i === 11 ? 1 : Math.pow(muscle, 1.12)
  const thick = i => BONES[i][2] * (female ? 0.9 : 1) * grow(i) * 1.12
  const hairColor = isDoc ? '#242938' : '#1b1412'

  return (
    <>
      <group ref={group}>
        {female && <mesh ref={skirt}><cylinderGeometry args={[0.14, 0.27, 0.24, 24]} /><meshStandardMaterial color={bottomColor} /></mesh>}
        {BONES.map((_, i) => (
          <mesh key={i} ref={m => (bones.current[i] = m)}>
            <cylinderGeometry args={i === 10 ? [thick(9) * 1.7, thick(8) * 2.3, 1, 24] : [thick(i), thick(i), 1, 20]} />
            <meshStandardMaterial color={cloth(i)} roughness={0.55} />
          </mesh>
        ))}
        {JOINTS.map((j, i) => (
          <mesh key={j} ref={m => (joints.current[i] = m)}>
            <sphereGeometry args={[thick([0, 2, 0, 2, 1, 3, 4, 6, 4, 6, 5, 7][i]), 20, 20]} />
            <meshStandardMaterial color={cloth([0, 2, 0, 2, 1, 3, 4, 6, 4, 6, 5, 7][i])} roughness={0.55} />
          </mesh>
        ))}

        {/* Stylized Roblox / Bitmoji sculpted head */}
        <group ref={head}>
          <mesh castShadow>
            <sphereGeometry args={[0.205, 32, 32]} />
            <meshStandardMaterial color={L.skin} roughness={0.48} />
          </mesh>
          {/* Ears */}
          {[-0.198, 0.198].map(x => (
            <mesh key={x} position={[x, -0.005, 0]}>
              <sphereGeometry args={[0.042, 14, 14]} />
              <meshStandardMaterial color={L.skin} roughness={0.5} />
            </mesh>
          ))}
          {/* Subtle nose */}
          <mesh position={[0, -0.018, 0.198]}>
            <sphereGeometry args={[0.025, 14, 14]} />
            <meshStandardMaterial color={L.skin} roughness={0.52} />
          </mesh>
          {/* Expressive glossy eyes with catchlights */}
          {[-0.068, 0.068].map(x => (
            <group key={x}>
              <mesh position={[x, 0.026, 0.173]} scale={[1, 1.16, 0.7]}>
                <sphereGeometry args={[0.036, 18, 18]} />
                <meshStandardMaterial color="#ffffff" roughness={0.18} />
              </mesh>
              <mesh position={[x, 0.024, 0.196]}>
                <sphereGeometry args={[0.021, 16, 16]} />
                <meshStandardMaterial color="#161829" roughness={0.1} metalness={0.1} />
              </mesh>
              <mesh position={[x + 0.007, 0.032, 0.213]}>
                <sphereGeometry args={[0.006, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              {/* Eyebrow */}
              <mesh position={[x, 0.082, 0.17]} rotation={[0, 0, x < 0 ? 0.08 : -0.08]}>
                <boxGeometry args={[0.062, 0.015, 0.018]} />
                <meshStandardMaterial color={hairColor} roughness={0.7} />
              </mesh>
            </group>
          ))}
          {/* Warm soft cheeks */}
          {[-0.115, 0.115].map(x => (
            <mesh key={x} position={[x, -0.03, 0.155]}>
              <sphereGeometry args={[0.028, 12, 12]} />
              <meshBasicMaterial color="#f59e9e" transparent opacity={0.22} />
            </mesh>
          ))}
          {/* Animated speaking mouth */}
          <mesh ref={mouth} visible={!['happy', 'wow', 'grin', 'smirk'].includes(L.face)} position={[0, -0.082, 0.184]} scale={[1, 0.45, 0.5]}>
            <capsuleGeometry args={[0.022, 0.045, 8, 12]} />
            <meshStandardMaterial color={speaking ? '#e11d48' : '#9f3b46'} roughness={0.55} />
          </mesh>
          {/* Styled modern hair cap */}
          <mesh position={[0, 0.045, -0.015]} rotation={[-0.36, 0, 0]}>
            <sphereGeometry args={[0.214, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial color={hairColor} roughness={0.62} />
          </mesh>
          {/* Front quiff / volume */}
          {!female && (
            <mesh position={[0, 0.18, 0.08]} rotation={[0.4, 0, 0]} scale={[1.25, 0.55, 0.85]}>
              <sphereGeometry args={[0.12, 18, 18]} />
              <meshStandardMaterial color={hairColor} roughness={0.58} />
            </mesh>
          )}
          {/* Female sporty ponytail */}
          {female && (
            <mesh position={[0, 0.04, -0.21]} scale={[0.95, 1.35, 0.9]}>
              <capsuleGeometry args={[0.075, 0.16, 10, 16]} />
              <meshStandardMaterial color={hairColor} roughness={0.6} />
            </mesh>
          )}
          {female && <group>
            {[-0.19, 0.19].map(x => <mesh key={x} position={[x, -0.1, -0.02]}><capsuleGeometry args={[0.055, 0.26, 8, 16]} /><meshStandardMaterial color={hairColor} /></mesh>)}
            <mesh position={[0, -0.12, -0.13]}><capsuleGeometry args={[0.14, 0.26, 12, 20]} /><meshStandardMaterial color={hairColor} /></mesh>
            {[-0.068, 0.068].map(x => <mesh key={x} position={[x * 1.15, 0.062, 0.2]} rotation={[0, 0, x < 0 ? 0.3 : -0.3]}><boxGeometry args={[0.07, 0.012, 0.01]} /><meshBasicMaterial color="#111" /></mesh>)}
            <mesh position={[0.15, 0.14, 0.1]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color="#ff4f8b" /></mesh>
            
          </group>}
          {L.face === 'happy' && <mesh position={[0, -0.07, 0.2]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.055, 0.014, 8, 24, Math.PI]} /><meshBasicMaterial color="#7a1f2b" /></mesh>}
          {L.face === 'wow' && <mesh position={[0, -0.085, 0.2]}><torusGeometry args={[0.028, 0.012, 8, 24]} /><meshBasicMaterial color="#7a1f2b" /></mesh>}
          {(L.extra === 'glasses' || L.extra === 'shades') && <group position={[0, 0.025, 0.225]}>
            {[-0.07, 0.07].map(x => <group key={x} position={[x, 0, 0]}><mesh><torusGeometry args={[0.048, 0.008, 8, 24]} /><meshStandardMaterial color="#111" /></mesh>{L.extra === 'shades' && <mesh><circleGeometry args={[0.048, 24]} /><meshStandardMaterial color="#0b0b12" /></mesh>}</group>)}
            <mesh><boxGeometry args={[0.05, 0.01, 0.01]} /><meshStandardMaterial color="#111" /></mesh></group>}
          {L.extra === 'cap' && <group position={[0, 0.13, 0]}><mesh><sphereGeometry args={[0.22, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={topColor} /></mesh><mesh position={[0, 0.01, 0.22]}><boxGeometry args={[0.24, 0.025, 0.16]} /><meshStandardMaterial color={topColor} /></mesh></group>}
          {L.extra === 'headphones' && <group><mesh><torusGeometry args={[0.235, 0.022, 8, 32, Math.PI]} /><meshStandardMaterial color="#222" /></mesh>{[-0.235, 0.235].map(x => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.065, 0.065, 0.05, 20]} /><meshStandardMaterial color="#ff5d8f" /></mesh>)}</group>}
          {L.face === 'grin' && <mesh position={[0, -0.07, 0.205]} rotation={[0, 0, Math.PI]}><circleGeometry args={[0.055, 24, 0, Math.PI]} /><meshBasicMaterial color="#ffffff" /></mesh>}
          {L.face === 'smirk' && <mesh position={[0.015, -0.07, 0.205]} rotation={[0, 0, Math.PI + 0.35]}><torusGeometry args={[0.042, 0.011, 8, 24, Math.PI * 0.75]} /><meshBasicMaterial color="#7a1f2b" /></mesh>}
          {(L.face === 'wink' || L.face === 'sleepy') && (L.face === 'wink' ? [0.068] : [-0.068, 0.068]).map(x => <group key={x} position={[x, 0.03, 0.222]}>
            <mesh scale={[1, L.face === 'wink' ? 1 : 0.55, 0.35]} position={[0, L.face === 'wink' ? 0 : 0.018, 0]}><sphereGeometry args={[0.042, 16, 16]} /><meshStandardMaterial color={L.skin} /></mesh>
            <mesh position={[0, -0.002, 0.018]}><boxGeometry args={[0.062, 0.01, 0.006]} /><meshBasicMaterial color="#222" /></mesh></group>)}
          {/* Athletic headband or Coach headset */}
          {bandColor && (
            <mesh position={[0, 0.105, 0]} rotation={[Math.PI / 2 - 0.22, 0, 0]}>
              <torusGeometry args={[0.198, 0.02, 10, 48]} />
              <meshStandardMaterial color={bandColor} roughness={0.35} />
            </mesh>
          )}
          {isCoach && (
            <group>
              <mesh position={[-0.205, 0.01, 0.02]}><cylinderGeometry args={[0.045, 0.045, 0.03, 18]} /><meshStandardMaterial color="#ffb547" metalness={0.5} roughness={0.3} /></mesh>
              <mesh position={[-0.14, -0.055, 0.14]} rotation={[0, 0.6, 1.2]}><cylinderGeometry args={[0.009, 0.009, 0.16, 10]} /><meshStandardMaterial color="#1e293b" /></mesh>
            </group>
          )}
          {isDoc && (
            <mesh position={[0, 0.025, 0.19]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.04, 0.005, 8, 24]} />
              <meshStandardMaterial color="#38bdf8" metalness={0.6} />
            </mesh>
          )}
        </group>

        {/* Hands with athletic wristbands */}
        {[0, 1].map(i => (
          <group key={i} ref={m => (ends.current[i] = m)}>
            <mesh><sphereGeometry args={[0.068 * Math.pow(muscle, 1.08), 16, 16]} /><meshStandardMaterial color={L.skin} roughness={0.46} /></mesh>
            <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.058, 0.014, 8, 20]} /><meshStandardMaterial color={isDoc ? '#0284c7' : bandColor || '#ffb547'} /></mesh>
          </group>
        ))}

        {/* Modern chunky athletic sneakers with soles */}
        {[2, 3].map(i => (
          <group key={i} ref={m => (ends.current[i] = m)}>
            <mesh position={[0, -0.015, 0.05]} scale={[1, 0.65, 1.6]}>
              <boxGeometry args={[0.13, 0.11, 0.15]} />
              <meshStandardMaterial color={isDoc ? '#e2e8f0' : '#f8fafc'} roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.05, 0.055]} scale={[1.05, 0.25, 1.66]}>
              <boxGeometry args={[0.13, 0.1, 0.15]} />
              <meshStandardMaterial color={topColor} roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[0, -0.97, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.59, 64]} />
        <meshBasicMaterial color={isDoc ? '#38bdf8' : isCoach ? '#8b6bff' : '#ffb547'} transparent opacity={0.85} />
      </mesh>
    </>
  )
}

export default function Avatar({ gender, pose, demo, style, variant = 'athlete', speaking = false }) {
  return (
    <Canvas camera={{ position: [0, 0.36, 2.75], fov: 44 }} onCreated={({ camera }) => camera.lookAt(0, -0.1, 0)} aria-label={`${gender} ${variant} avatar`}>
      <ambientLight intensity={0.85} />
      <directionalLight position={[2.5, 4, 4]} intensity={2.1} />
      <pointLight position={[-2.5, 1.5, -1]} color={variant === 'doctor' ? '#38bdf8' : '#8b6bff'} intensity={10} />
      <pointLight position={[2, -0.5, 2]} color="#ffb547" intensity={5} />
      <Rig female={gender === 'female'} pose={pose} demo={demo} style={style} variant={variant} speaking={speaking} />
    </Canvas>
  )
}
