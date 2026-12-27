import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { NavLink } from 'react-router-dom'
import * as THREE from 'three'
import { Rig } from './Avatar'
import { Gymmates } from './Squad'
import { useI18n } from './i18n'
import { api } from './api'
import { Charts, DailyBriefing } from './Extra'
import {
  IconDumbbell, IconSwords, IconMic, IconStethoscope, IconTrophy,
  IconFlame, IconArrowRight, IconPlan, IconNutrition, IconRun, IconCamera,
} from './Icons'

const KEYS = [
  [0, [0, 0.35, 3.55], [0, -0.05, 0]],
  [0.18, [0, 0.35, 3.55], [0, -0.05, 0]],
  [0.34, [1.0, 0.55, -0.8], [0, 0.1, -9]],
  [0.54, [0.0, 0.52, -7.2], [0, 0.35, -18]],
  [0.76, [0.0, 0.48, -11.2], [0, 0.35, -19]],
  [0.92, [2.6, 5.8, -1.2], [0, -0.8, -10]],
  [1, [2.6, 5.8, -1.2], [0, -0.8, -10]],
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

function BackWallBillboard() {
  const texture = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 1600; c.height = 600
    const g = c.getContext('2d')
    const bg = g.createLinearGradient(0, 0, 1600, 600)
    bg.addColorStop(0, '#0f1629')
    bg.addColorStop(0.5, '#1c183c')
    bg.addColorStop(1, '#0d192b')
    g.fillStyle = bg; g.fillRect(0, 0, 1600, 600)
    g.strokeStyle = 'rgba(255,181,71,0.55)'; g.lineWidth = 8; g.strokeRect(24, 24, 1552, 552)
    g.fillStyle = '#ffb547'; g.font = 'bold 40px Space Grotesk, sans-serif'; g.textAlign = 'center'
    g.fillText('FITVERSE  ·  RIVAL ARENA', 800, 150)
    g.fillStyle = '#ffffff'; g.font = '800 94px Space Grotesk, sans-serif'
    g.fillText('YOUR BODY.', 800, 275)
    g.fillStyle = '#ffd596'
    g.fillText('YOUR AVATAR.', 800, 385)
    g.fillStyle = '#2ce6a8'
    g.fillText('YOUR ARENA.', 800, 495)
    return new THREE.CanvasTexture(c)
  }, [])
  return (
    <mesh position={[0, 1.15, -18.5]}>
      <planeGeometry args={[10.2, 4.2]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  )
}

const Box = ({ p, s, c, glow }) => (
  <mesh position={p}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} emissive={glow ? c : '#000'} emissiveIntensity={glow ? 1.5 : 0} roughness={0.58} />
  </mesh>
)

function Gym() {
  return (
    <>
      <Box p={[0, -1.05, -8]} s={[14, 0.1, 30]} c="#121726" />
      <Box p={[0, -0.99, -8]} s={[1.9, 0.01, 28]} c="#1e2740" />
      {/* Back wall frame replacing empty black void */}
      <Box p={[0, 1.2, -19]} s={[13, 5.4, 0.4]} c="#0d1220" />
      <BackWallBillboard />
      {Array.from({ length: 12 }, (_, i) => [-1, 1].map(d => (
        <mesh key={i + ':' + d} position={[d * 0.72, 2.55, 2 - i * 1.9]} rotation={[0, d * 0.42, 0]}>
          <boxGeometry args={[1.55, 0.04, 0.16]} />
          <meshBasicMaterial color={i % 2 ? '#ffe0a8' : '#a892ff'} />
        </mesh>
      )))}
      {Array.from({ length: 38 }, (_, i) => [-5.1, 5.1].map(x => (
        <Box key={i + ':' + x} p={[x, 0.8, 5 - i * 0.65]} s={[0.09, 3.8, 0.18]} c="#202a45" />
      )))}
      {[-5.3, 5.3].map(x => <Box key={x} p={[x, 0.8, -8]} s={[0.2, 4.2, 28]} c="#0b0f1c" />)}
      {[-2.0, 2.0].map((x, idx) => <Box key={x} p={[x, 2.35, -8]} s={[0.05, 0.04, 26]} c={idx ? '#8b6bff' : '#ffb547'} glow />)}
      {Array.from({ length: 7 }, (_, i) => -i * 2.6).map(z => (
        <group key={z}>
          <Box p={[3.6, -0.7, z]} s={[1.2, 0.16, 0.62]} c="#182035" />
          <Box p={[4.1, -0.25, z]} s={[0.08, 0.9, 0.5]} c="#3b496e" />
          {[-0.6, 0.6].map(d => <Box key={d} p={[-4.0, 0, z + d]} s={[0.1, 2, 0.1]} c="#ffb547" />)}
          <Box p={[-4.0, 0.42, z]} s={[0.06, 0.06, 1.85]} c="#cbd5e1" />
        </group>
      ))}
    </>
  )
}

function CountdownPill({ event }) {
  const [nowMs, setNowMs] = useState(Date.now())
  useEffect(() => { const id = setInterval(() => setNowMs(Date.now()), 1000); return () => clearInterval(id) }, [])
  if (!event) return null
  const live = nowMs >= new Date(event.start)
  const left = Math.max(0, Math.floor((new Date(live ? event.end : event.start) - nowMs) / 1000))
  const hhmmss = new Date(left * 1000).toISOString().slice(11, 19)
  return (
    <NavLink to={`/events/${event.id ?? 'weekly'}`} className="interactive panel !py-2.5 !px-4 flex items-center gap-3 no-underline hover:border-[#ffb547]">
      <IconTrophy size={20} className="text-gold" />
      <div className="text-left">
        <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald">{live ? 'LIVE NOW' : 'UPCOMING CONTEST'}</span>
        <b className="text-sm text-white block leading-tight">{event.title}</b>
      </div>
      <span className="badge gold num">{Math.floor(left / 86400)}d {hhmmss}</span>
    </NavLink>
  )
}

export default function Journey({ user, stats, me, mine, tier, tick }) {
  const { t: tr } = useI18n()
  const wrap = useRef(), t = useRef(0), beats = useRef([]), fill = useRef()
  const [today, setToday] = useState(null)
  const [nextEv, setNextEv] = useState(null)

  useEffect(() => {
    api('/today').then(setToday).catch(() => {})
    api('/events').then(list => setNextEv(list.find(x => new Date(x.end) > new Date()))).catch(() => {})
  }, [tick])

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
        const o = Math.min(1, Math.max(0, Math.min((p - a) / 0.045, (b - p) / 0.045)))
        el.style.opacity = o
        el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
        el.style.transform = `translateY(${(1 - o) * 20}px)`
      })
      id = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(id)
  }, [])

  const beat = i => el => { if (el) beats.current[i] = el }
  const female = user.gender === 'female'
  const stops = [
    ['You', 0],
    ['Features', 0.25],
    ['Hub', 0.50],
    ['Arena', 0.75],
    ['Ranks', 1],
  ]

  return (
    <div ref={wrap} className="journey">
      <div className="pin">
        <Canvas camera={{ fov: 50 }} dpr={[1, 1.5]} aria-label="FitVerse 3D Gym">
          <color attach="background" args={['#090d1a']} />
          <fog attach="fog" args={['#090d1a', 10, 30]} />
          <ambientLight intensity={0.95} />
          <directionalLight position={[2.5, 4.5, 4]} intensity={1.75} />
          <pointLight position={[-3, 1.5, -10]} color="#ffb547" intensity={20} />
          <pointLight position={[3, 1.5, -6]} color="#8b6bff" intensity={15} />
          <pointLight position={[0, 2.2, -16]} color="#38bdf8" intensity={16} />
          <Camera t={t} /><Gym /><Gymmates /><Rig female={female} />
        </Canvas>

        {/* Scroll Rail ending cleanly at Ranks */}
        <div className="rail">
          <i ref={fill} />
          {stops.map(([label, pos]) => (
            <button
              key={label}
              style={{ top: `${pos * 100}%` }}
              onClick={() => scrollTo({ top: pos * (wrap.current.offsetHeight - innerHeight), behavior: 'smooth' })}
            >
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Beat 0: Rich Overview Hero (Streak + Challenges + Stats + Event Countdown) */}
        <div ref={beat(0)} data-win="-1,.16" className="beat">
          <div className="beat-pad">
            <div className="hero2-top">
              <div>
                <p className="font-bold text-xl md:text-3xl m-0">
                  {tr('welcomeBack')} <span className="text-gradient">{user.username}</span>
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="badge gold">{tier} Tier · {me.score} XP</span>
                  <span className="badge emerald"><IconFlame size={13} /> {mine.streak} Day Streak</span>
                </div>
              </div>
              <CountdownPill event={nextEv} />
            </div>

            <div className="hero2-bottom">
              <div className="space-y-3 max-w-md">
                <h1 className="hero2-title">{tr('tagline')}</h1>
                {today && (
                  <div className="panel !p-3 space-y-1.5 interactive">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-gold uppercase tracking-wider">Today's Challenges</span>
                      <span className="text-mute">{today.water_ml} ml · {today.food_kcal} kcal</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {today.challenges.slice(0, 4).map(c => (
                        <div key={c.title} className="text-[11px]">
                          <div className="flex justify-between"><span>{c.title}</span><b>{c.done}/{c.target}</b></div>
                          <progress value={c.done} max={c.target} className="!h-1.5 mt-0.5" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="stat-strip">
                {[
                  [tr('score'), me.score],
                  [tr('rank'), '#' + me.rank],
                  [tr('streak'), mine.streak + 'd'],
                  [tr('workouts'), stats.workouts],
                  [tr('reps'), stats.reps],
                  [tr('estKcal'), stats.calories_burned],
                ].map(([l, v]) => (
                  <div key={l} className="stat-pill"><b>{v}</b><span>{l}</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Beat 1: Earn Every Rep + Core Features directly under it */}
        <div ref={beat(1)} data-win=".18,.38" className="beat">
          <div className="beat-pad justify-center items-center text-center gap-6">
            <div>
              <span className="badge gold mb-2">Core Capabilities</span>
              <p className="sign">Earn <span className="text-gradient">every rep.</span></p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full max-w-5xl interactive">
              {[
                [IconCamera, '6 AI Workouts', 'On-device camera counts squats, push-ups, curls, lunges, press & jacks.', '/workout'],
                [IconMic, 'Speaking Coach', '3D coach avatar speaks across 19 Indian languages via Sarvam Bulbul.', '/coach'],
                [IconStethoscope, 'Health Zone', 'Consult Dr. Ananya for Indian food intake, hydration & recovery.', '/health'],
                [IconTrophy, 'Badge Contests', 'Race live toward weekly contest badges and claim the crown.', '/events'],
              ].map(([Ico, h, p, to]) => (
                <NavLink key={h} to={to} className="panel card-accent !p-4 text-left no-underline text-white hover:border-[#ffb547]">
                  <div className="w-10 h-10 rounded-xl grid place-items-center bg-[#ffb547]/15 text-gold mb-2.5"><Ico size={20} /></div>
                  <h3 className="text-base font-bold m-0">{h}</h3>
                  <p className="text-xs text-mute m-0 mt-1 leading-relaxed">{p}</p>
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        {/* Beat 2: Merged Strength Zone + Hub + Live Analytics + Daily Briefing — ALL visible at once */}
        <div ref={beat(2)} data-win=".41,.63" className="beat">
          <div className="beat-pad justify-center gap-3 overflow-y-auto">
            <div className="max-w-6xl mx-auto w-full space-y-3 interactive">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="badge violet">Training Hub & Live Analytics</span>
                  <h2 className="!m-0 !text-2xl">Strength Zone</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <NavLink to="/workout" className="btn !py-2 !px-4 !text-xs"><IconDumbbell size={15} /> Start Workout</NavLink>
                  <NavLink to="/plan" className="btn-ai !py-2 !px-4 !text-xs"><IconPlan size={15} /> AI Plan</NavLink>
                  <NavLink to="/run" className="btn-ghost !py-2 !px-4 !text-xs"><IconRun size={15} /> GPS Run</NavLink>
                  <NavLink to="/food" className="btn-ghost !py-2 !px-4 !text-xs"><IconNutrition size={15} /> Nutrition</NavLink>
                </div>
              </div>
              <DailyBriefing compact />
              <Charts tick={tick} compact />
            </div>
          </div>
        </div>

        {/* Beat 3: Rival Lobby Launchpad framed against the illuminated back wall */}
        <div ref={beat(3)} data-win=".66,.86" className="beat">
          <div className="beat-pad justify-end items-center text-center pb-28">
            <div className="panel glow-card max-w-2xl w-full !p-6 space-y-3 interactive">
              <span className="badge emerald"><i className="live-dot" />4-Slot Rival Arena</span>
              <h2 className="!m-0 !text-2xl md:!text-3xl">Your Body. Your Avatar. Your Arena.</h2>
              <p className="text-sm text-mute m-0">Enter the 4-slot multiplayer lobby to invite friends into empty spots, launch 60-second rep battles, or chase the weekly contest badge crown.</p>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <NavLink to="/rivalry" className="btn"><IconSwords size={17} /> Enter Rival Lobby <IconArrowRight size={16} /></NavLink>
                <NavLink to="/events" className="btn-ghost"><IconTrophy size={17} /> View Contests</NavLink>
              </div>
            </div>
          </div>
        </div>

        {/* Beat 4: Final Stop — Scroll ENDS cleanly right here! */}
        <div ref={beat(4)} data-win=".89,2" className="beat">
          <div className="beat-pad justify-center items-center text-center gap-5">
            <p className="sign">Outwork<br /><span className="text-gradient">yesterday.</span></p>
            <div className="flex flex-wrap justify-center gap-3 interactive">
              <NavLink to="/board" className="btn"><IconTrophy size={17} /> See Leaderboard</NavLink>
              <NavLink to="/workout" className="btn-ghost"><IconDumbbell size={17} /> Start Training</NavLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
