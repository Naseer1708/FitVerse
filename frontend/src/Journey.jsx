import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { NavLink } from 'react-router-dom'
import * as THREE from 'three'
import { Rig } from './Avatar'

// camera keys: scroll progress, position, look-at
const KEYS = [[0, [0, .35, 3.4], [0, -.1, 0]], [.1, [0, .35, 3.4], [0, -.1, 0]], [.25, [1.3, .5, 0], [0, 0, -6]],
  [.4, [.6, .5, -7], [0, 0, -13]], [.5, [-.2, .4, -8.6], [-3, -.2, -10]], [.76, [-.5, .3, -9], [-3, -.2, -10]], [.92, [3, 8, 0], [0, -1, -9]], [1, [3, 8, 0], [0, -1, -9]]]
const ease = x => x * x * (3 - 2 * x)

function Camera({ t }) {
  const a = new THREE.Vector3(), b = new THREE.Vector3()
  useFrame(({ camera }) => {
    const i = Math.max(1, KEYS.findIndex(k => k[0] >= t.current)), [p0, c0, l0] = KEYS[i - 1], [p1, c1, l1] = KEYS[i]
    const k = ease(Math.min(1, Math.max(0, (t.current - p0) / (p1 - p0))))
    camera.position.fromArray(c0).lerp(a.fromArray(c1), k)
    camera.lookAt(a.fromArray(l0).lerp(b.fromArray(l1), k))
  })
  return null
}

const Box = ({ p, s, c, glow }) => <mesh position={p}><boxGeometry args={s} />
  <meshStandardMaterial color={c} emissive={glow ? c : '#000'} emissiveIntensity={glow ? 1.6 : 0} roughness={.7} /></mesh>

function Gym() {
  return (<>
    <Box p={[0, -1.05, -7]} s={[12, .1, 26]} c="#2a170c" /><Box p={[0, -.99, -7]} s={[1.6, .01, 26]} c="#0d0907" />
    {Array.from({ length: 12 }, (_, i) => [-1, 1].map(d => <mesh key={i + ':' + d} position={[d * .7, 2.35, 2 - i * 2]} rotation={[0, d * .45, 0]}><boxGeometry args={[1.5, .05, .22]} /><meshBasicMaterial color="#ffe3c4" /></mesh>))}
    {Array.from({ length: 40 }, (_, i) => [-4.85, 4.85].map(x => <Box key={i + ':' + x} p={[x, .6, 5 - i * .65]} s={[.08, 3.4, .16]} c="#5a2d14" />))}
    {[-5, 5].map(x => <Box key={x} p={[x, .6, -7]} s={[.2, 3.4, 26]} c="#311508" />)}
    {[-1.8, 1.8].map(x => <Box key={x} p={[x, 2.2, -7]} s={[.06, .04, 24]} c="#c06b35" glow />)}
    {Array.from({ length: 8 }, (_, i) => -i * 2.6).map(z => <group key={z}>
      <Box p={[3.4, -.7, z]} s={[1.1, .14, .6]} c="#111" /><Box p={[3.9, -.25, z]} s={[.08, .9, .5]} c="#774424" />
      {[-.6, .6].map(d => <Box key={d} p={[-3.9, 0, z + d]} s={[.1, 2, .1]} c="#c06b35" />)}
      <Box p={[-3.9, .4, z]} s={[.06, .06, 1.8]} c="#999" /></group>)}
  </>)
}

export default function Journey({ user, stats, me, mine, tier }) {
  const wrap = useRef(), t = useRef(0), beats = useRef([]), fill = useRef()
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let id
    const loop = () => {
      const r = wrap.current.getBoundingClientRect()
      const goal = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))
      t.current += (goal - t.current) * (still ? 1 : .09)
      fill.current.style.height = t.current * 100 + '%'
      beats.current.forEach(el => {
        const [a, b] = el.dataset.win.split(',').map(Number), p = t.current
        const o = Math.min(1, Math.max(0, Math.min((p - a) / .04, (b - p) / .04)))
        el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.filter = `blur(${(1 - o) * 10}px)`
        el.style.transform = el.dataset.fly ? `scale(${.4 + Math.max(0, (p - a) / (b - a)) * 2})` : `translateY(${(1 - o) * 30}px)`
      })
      id = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(id)
  }, [])
  const beat = i => el => { if (el) beats.current[i] = el }
  const female = user.gender === 'female'
  return (
    <div ref={wrap} className="journey"><div className="pin">
      <Canvas camera={{ fov: 50 }} dpr={[1, 1.5]} aria-label="Scroll through your gym">
        <color attach="background" args={['#150b04']} /><fog attach="fog" args={['#150b04', 6, 24]} />
        <ambientLight intensity={.9} /><directionalLight position={[2, 4, 3]} intensity={1.6} />
        <pointLight position={[-3, 1.5, -10]} color="#e8b48a" intensity={15} />
        <Camera t={t} /><Gym /><Rig female={female} />
        <group position={[-3, 0, -10]} rotation={[0, 1.2, 0]}><Rig female={female} demo="squat" /></group>
      </Canvas>
      <div ref={beat(0)} data-win="-1,.11" className="beat hero2">
        <p className="hello">Welcome back, <span>{user.username}</span><small>{tier} tier · {me.score} XP</small></p>
        <h1>Stronger<br />starts<br />here.</h1>
        <dl>{[['Score', me.score], ['Rank', '#' + me.rank], ['Streak', mine.streak], ['Workouts', stats.workouts], ['Reps', stats.reps], ['Est. kcal', stats.calories_burned]].map(([l, v]) =>
          <div key={l}><dd>{v}</dd><dt>{l}</dt></div>)}</dl></div>
      <div className="rail"><i ref={fill} />{['You', 'Arena', 'Training', 'Explore', 'Ranks'].map((n, i) =>
        <button key={n} style={{ top: `${[0, 24, 54, 71, 97][i]}%` }} onClick={() => scrollTo({ top: scrollY + wrap.current.getBoundingClientRect().top + [0, .24, .54, .71, .97][i] * (wrap.current.offsetHeight - innerHeight), behavior: 'smooth' })}><span>{n}</span></button>)}</div>
      <div ref={beat(1)} data-win=".13,.38" data-fly="1" className="beat mid"><p className="sign">Earn<br />every rep.</p></div>
      <div ref={beat(2)} data-win=".47,.62" className="beat side"><div className="glass"><h3>Strength zone</h3>
        <p>Watch the demo squat, then let your camera count yours.</p><NavLink to="/workout" className="btn">Start workout</NavLink></div></div>
      <div ref={beat(3)} data-win=".63,.79" className="beat cards">{[['Training', 'Camera reps and GPS runs.', '/run', 'Go for a run'], ['Arena', 'Friends and leaderboard.', '/friends', 'Enter arena'], ['Personal', 'Food, water and AI coach.', '/coach', 'Ask coach']].map(([h, p, to, cta]) =>
        <div key={h} className="glass"><h3>{h}</h3><p>{p}</p><NavLink to={to} className="btn">{cta}</NavLink></div>)}</div>
      <div ref={beat(4)} data-win=".88,2" className="beat mid"><div><p className="sign">Outwork<br />yesterday.</p><NavLink to="/board" className="btn">See the leaderboard</NavLink></div></div>
    </div></div>)
}
