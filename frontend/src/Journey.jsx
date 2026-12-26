import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { NavLink } from 'react-router-dom'
import * as THREE from 'three'
import { Rig } from './Avatar'
import { Gymmates } from './Squad'
import { useI18n } from './i18n'

const KEYS = [
  [0, [0, 0.35, 3.4], [0, -0.1, 0]],
  [0.12, [0, 0.35, 3.4], [0, -0.1, 0]],
  [0.26, [1.3, 0.5, 0], [0, 0, -6]],
  [0.42, [0.6, 0.5, -7], [0, 0, -13]],
  [0.52, [-0.2, 0.4, -8.6], [-3, -0.2, -10]],
  [0.76, [-0.5, 0.3, -9], [-3, -0.2, -10]],
  [0.92, [3, 8, 0], [0, -1, -9]],
  [1, [3, 8, 0], [0, -1, -9]],
]
const ease = x => x * x * (3 - 2 * x)

function Camera({ t }) {
  const a = new THREE.Vector3(), b = new THREE.Vector3()
  useFrame(({ camera }) => {
    const i = Math.max(1, KEYS.findIndex(k => k[0] >= t.current))
    const [p0, c0, l0] = KEYS[i - 1], [p1, c1, l1] = KEYS[i]
    const k = ease(Math.min(1, Math.max(0, (t.current - p0) / (p1 - p0))))
    camera.position.fromArray(c0).lerp(a.fromArray(c1), k)
    camera.lookAt(a.fromArray(l0).lerp(b.fromArray(l1), k))
  })
  return null
}

const Box = ({ p, s, c, glow }) => (
  <mesh position={p}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} emissive={glow ? c : '#000'} emissiveIntensity={glow ? 1.8 : 0} roughness={0.65} />
  </mesh>
)

function Gym() {
  return (
    <>
      <Box p={[0, -1.05, -7]} s={[12, 0.1, 26]} c="#0d111d" />
      <Box p={[0, -0.99, -7]} s={[1.6, 0.01, 26]} c="#181f33" />
      {Array.from({ length: 12 }, (_, i) => [-1, 1].map(d => (
        <mesh key={i + ':' + d} position={[d * 0.72, 2.35, 2 - i * 2]} rotation={[0, d * 0.45, 0]}>
          <boxGeometry args={[1.5, 0.04, 0.18]} />
          <meshBasicMaterial color={i % 2 ? '#ffd596' : '#a892ff'} />
        </mesh>
      )))}
      {Array.from({ length: 40 }, (_, i) => [-4.85, 4.85].map(x => (
        <Box key={i + ':' + x} p={[x, 0.6, 5 - i * 0.65]} s={[0.08, 3.4, 0.16]} c="#1d243b" />
      )))}
      {[-5, 5].map(x => <Box key={x} p={[x, 0.6, -7]} s={[0.2, 3.4, 26]} c="#0b0e18" />)}
      {[-1.85, 1.85].map((x, idx) => <Box key={x} p={[x, 2.2, -7]} s={[0.05, 0.04, 24]} c={idx ? '#8b6bff' : '#ffb547'} glow />)}
      {Array.from({ length: 8 }, (_, i) => -i * 2.6).map(z => (
        <group key={z}>
          <Box p={[3.4, -0.7, z]} s={[1.1, 0.14, 0.6]} c="#141926" />
          <Box p={[3.9, -0.25, z]} s={[0.08, 0.9, 0.5]} c="#2f3b5c" />
          {[-0.6, 0.6].map(d => <Box key={d} p={[-3.9, 0, z + d]} s={[0.1, 2, 0.1]} c="#ffb547" />)}
          <Box p={[-3.9, 0.4, z]} s={[0.06, 0.06, 1.8]} c="#a8b3cf" />
        </group>
      ))}
    </>
  )
}

export default function Journey({ user, stats, me, mine, tier }) {
  const { t: tr } = useI18n()
  const wrap = useRef(), t = useRef(0), beats = useRef([]), fill = useRef()
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let id
    const loop = () => {
      if (!wrap.current) return
      const r = wrap.current.getBoundingClientRect()
      const goal = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)))
      t.current += (goal - t.current) * (still ? 1 : 0.09)
      if (fill.current) fill.current.style.height = t.current * 100 + '%'
      beats.current.forEach(el => {
        if (!el) return
        const [a, b] = el.dataset.win.split(',').map(Number), p = t.current
        const o = Math.min(1, Math.max(0, Math.min((p - a) / 0.04, (b - p) / 0.04)))
        el.style.opacity = o
        el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
        el.style.filter = `blur(${(1 - o) * 10}px)`
        el.style.transform = el.dataset.fly ? `scale(${0.45 + Math.max(0, (p - a) / (b - a)) * 1.65})` : `translateY(${(1 - o) * 26}px)`
      })
      id = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(id)
  }, [])
  const beat = i => el => { if (el) beats.current[i] = el }
  const female = user.gender === 'female'

  return (
    <div ref={wrap} className="journey">
      <div className="pin">
        <Canvas camera={{ fov: 50 }} dpr={[1, 1.5]} aria-label="Scroll through your 3D FitVerse gym">
          <color attach="background" args={['#06070b']} />
          <fog attach="fog" args={['#06070b', 6, 24]} />
          <ambientLight intensity={0.85} />
          <directionalLight position={[2, 4, 3]} intensity={1.7} />
          <pointLight position={[-3, 1.5, -10]} color="#ffb547" intensity={18} />
          <pointLight position={[3, 1.5, -6]} color="#8b6bff" intensity={14} />
          <Camera t={t} /><Gym /><Gymmates /><Rig female={female} />
          <group position={[-3, 0, -10]} rotation={[0, 1.2, 0]}><Rig female={female} demo="squat" /></group>
        </Canvas>

        <div ref={beat(0)} data-win="-1,.13" className="beat hero2">
          <p className="hello">
            {tr('welcomeBack')} <span>{user.username}</span>
            <small className="block text-xs text-gold mt-1 font-semibold uppercase tracking-widest">{tier} tier · {me.score} XP</small>
          </p>
          <h1>{tr('tagline')}</h1>
          <dl>
            {[
              [tr('score'), me.score],
              [tr('rank'), '#' + me.rank],
              [tr('streak'), mine.streak + 'd'],
              [tr('workouts'), stats.workouts],
              [tr('reps'), stats.reps],
              [tr('estKcal'), stats.calories_burned],
            ].map(([l, v]) => <div key={l}><dd>{v}</dd><dt>{l}</dt></div>)}
          </dl>
        </div>

        <div className="rail">
          <i ref={fill} />
          {['You', 'Arena', 'Train', 'Hub', 'Ranks'].map((n, i) => (
            <button key={n} style={{ top: `${[0, 24, 54, 72, 97][i]}%` }}
              onClick={() => scrollTo({ top: scrollY + wrap.current.getBoundingClientRect().top + [0, 0.24, 0.54, 0.72, 0.97][i] * (wrap.current.offsetHeight - innerHeight), behavior: 'smooth' })}>
              <span>{n}</span>
            </button>
          ))}
        </div>

        <div ref={beat(1)} data-win=".15,.39" data-fly="1" className="beat mid">
          <p className="sign">Earn<br /><span className="text-gradient">every rep.</span></p>
        </div>

        <div ref={beat(2)} data-win=".47,.62" className="beat side">
          <div className="glass">
            <span className="badge gold mb-2">Live Vision</span>
            <h3 className="text-xl mb-1">Strength Zone</h3>
            <p className="text-sm text-mute mb-3">Watch your 3D avatar mirror every clean squat, push-up and curl with multilingual voice cues.</p>
            <NavLink to="/workout" className="btn">{tr('startWorkout')}</NavLink>
          </div>
        </div>

        <div ref={beat(3)} data-win=".64,.80" className="beat cards">
          {[
            ['Training', 'Camera reps & GPS runs.', '/run', 'Start Run'],
            ['AI Plan', '7-day workout & Desi diet.', '/plan', 'Generate Plan'],
            ['AI Coach', '19-language voice coach.', '/coach', 'Ask Coach'],
          ].map(([h, p, to, cta]) => (
            <div key={h} className="glass">
              <h3 className="text-lg mb-1">{h}</h3>
              <p className="text-sm text-mute mb-3">{p}</p>
              <NavLink to={to} className="btn !py-2 !px-4 !text-xs">{cta}</NavLink>
            </div>
          ))}
        </div>

        <div ref={beat(4)} data-win=".88,2" className="beat mid">
          <div>
            <p className="sign">Outwork<br /><span className="text-gradient">yesterday.</span></p>
            <NavLink to="/board" className="btn">See Leaderboard</NavLink>
          </div>
        </div>
      </div>
    </div>
  )
}
