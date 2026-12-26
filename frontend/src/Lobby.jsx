import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { api } from './api'
import { Rig } from './Avatar'
import { Label, usePresence } from './Squad'
import Workout from './Workout'
import { useToast } from './ui'

const NAMES = { squat: 'Squats', pushup: 'Push-ups', curl: 'Curls' }

export default function Lobby({ user, onSaved }) {
  const toast = useToast()
  const [exercise, setExercise] = useState('squat')
  const [m, setM] = useState(null)
  const [error, setError] = useState('')
  const { friends } = usePresence()
  const reps = useRef(0)
  const savedEnd = useRef(false)
  const { state } = useLocation()
  const fail = e => setError(e.message)
  const call = (path, body) => { setError(''); return api(path, body, 'POST').then(setM).catch(fail) }

  useEffect(() => { if (state?.join) call(`/party/${state.join}/join`) }, [state?.join])
  useEffect(() => {
    if (!m) return
    const t = setTimeout(() => {
      const live = m.countdown === 0 && reps.current > (m.members.find(x => x.me)?.reps ?? 0) && m.left > 0
      api(live ? `/party/${m.id}/reps` : `/party/${m.id}`, live ? { reps: reps.current } : undefined)
        .then(setM)
        .catch(e => { fail(e); setM({ ...m }) })
    }, 1200)
    return () => clearTimeout(t)
  }, [m])

  useEffect(() => {
    if (m?.countdown > 0) { reps.current = 0; savedEnd.current = false }
  }, [m?.countdown > 0])

  // Ensure reps from a finished squad battle are always persisted cleanly
  useEffect(() => {
    if (m?.left === 0 && reps.current > 0 && !savedEnd.current) {
      savedEnd.current = true
      const n = reps.current
      api('/workouts', { exercise: m.exercise, reps: n, seconds: Math.max(60, n) })
        .then(() => { toast(`Squad match saved! +${n} XP`); onSaved?.() })
        .catch(() => {})
    }
  }, [m?.left])

  const members = m?.members || [{ username: user.username, gender: user.gender, me: true }]
  const board = [...members].sort((a, b) => (b.reps || 0) - (a.reps || 0))

  if (m && m.left > 0) {
    return (
      <>
        <Workout gender={user.gender} onSaved={onSaved} fixed={m.exercise} over={false} onReps={n => reps.current = n} />
        <div className="versus" role="status">
          <span className="text-xs uppercase tracking-wider text-mute">
            {m.countdown ? `Get ready: ${m.countdown}s · Start camera!` : `⏱ ${m.left}s remaining`}
          </span>
          {board.map(p => (
            <b key={p.username}>{p.username}: {p.me ? Math.max(p.reps, reps.current) : p.reps}</b>
          ))}
        </div>
      </>
    )
  }

  return (
    <section className="space-y-4">
      <div className="stage lobby-stage relative">
        <div className="absolute top-3 left-3 z-10 flex gap-2">
          <span className="badge emerald"><i className="live-dot" />{members.length}/4 Squad Ready</span>
          <span className="badge gold">{NAMES[m?.exercise || exercise]}</span>
        </div>
        <Canvas camera={{ position: [0, 0.7, 5.2], fov: 42 }}>
          <ambientLight intensity={1} />
          <directionalLight position={[2, 4, 4]} intensity={2} />
          <pointLight position={[-3, 2, 2]} color="#ffb547" intensity={10} />
          {[0, 1, 2, 3].map(i => {
            const p = members[i], x = [-0.55, 0.55, -1.65, 1.65][i]
            return (
              <group key={i} position={[x, 0, i > 1 ? -0.5 : 0]}>
                {p ? (
                  <><Rig female={p.gender === 'female'} style={p.style} /><Label text={p.username + (p.me ? ' (you)' : '')} /></>
                ) : (
                  <><mesh position={[0, -0.97, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.35, 0.42, 40]} /><meshBasicMaterial color="#475569" /></mesh><Label text="+ Empty slot" /></>
                )}
              </group>
            )
          })}
        </Canvas>
      </div>

      <div className="lobby-bar">
        {error && <p role="alert" className="text-rose-300 text-sm w-full text-center">{error}</p>}
        {!m ? (
          <>
            <div className="chips">
              {Object.entries(NAMES).map(([k, n]) => (
                <button key={k} aria-pressed={exercise === k} onClick={() => setExercise(k)}>{n}</button>
              ))}
            </div>
            <button className="play" onClick={() => call('/party', { exercise })}>QUICK MATCH</button>
            <button className="btn-ghost" onClick={() => call('/party', { exercise, public: false })}>Private Squad</button>
          </>
        ) : (
          <>
            <span className="badge gold">{NAMES[m.exercise]} · {members.length}/4</span>
            {m.host ? <button className="play" onClick={() => call(`/party/${m.id}/start`)}>START BATTLE</button> : <span className="text-mute">Waiting for host to start…</span>}
            <button className="btn-ghost" onClick={() => setM(null)}>Leave Lobby</button>
          </>
        )}
      </div>

      {m && (
        <div className="chips justify-center">
          {friends.length ? friends.map(f => (
            <button key={f.username} onClick={() => api(`/party/${m.id}/invite`, { username: f.username }).then(() => toast('Invite sent to ' + f.username)).catch(fail)}>
              + Invite {f.username}
            </button>
          )) : <p className="text-sm text-mute">No friends online right now — share your username or start solo!</p>}
        </div>
      )}

      {m?.left === 0 && (
        <div className="panel glow-card text-center space-y-2">
          <h3 className="text-xl">Battle Results</h3>
          <ol className="space-y-1">
            {board.map((p, i) => (
              <li key={p.username} className="text-base font-bold">
                {['🥇', '🥈', '🥉', '4.'][i]} {p.username}: <span className="text-gold">{p.reps} reps</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
