import { BackWallBillboard } from './Journey'
import ArenaFX from './ArenaFX'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { api } from './api'
import { Rig } from './Avatar'
import { Label, usePresence } from './Squad'
import Workout from './Workout'
import BotDuel from './BotDuel'
import { useToast } from './ui'
import { IconSwords, IconUsers, IconPlus, IconTrophy } from './Icons'

const NAMES = {
  squat: 'Squats',
  pushup: 'Push-ups',
  curl: 'Curls',
  lunge: 'Lunges',
  press: 'Press',
  jj: 'Jacks',
}

export default function Lobby({ user, onSaved }) {
  const toast = useToast()
  const [exercise, setExercise] = useState('squat')
  const [m, setM] = useState(null)
  const [error, setError] = useState('')
  const [allFriends, setAllFriends] = useState([])
  const [inviteOpen, setInviteOpen] = useState(false)
  const [quick, setQuick] = useState(false)
  const [bot, setBot] = useState(false)
  const { friends: onlineFriends } = usePresence()
  const reps = useRef(0)
  const savedEnd = useRef(false)
  const { state } = useLocation()
  const fail = e => { setError(e.message); toast(e.message, 'err') }
  const call = (path, body) => { setError(''); return api(path, body, 'POST').then(setM).catch(fail) }

  // Load ALL accepted friends (so invites work even when a friend hasn't pinged in the last 30s!)
  useEffect(() => {
    api('/friends')
      .then(res => setAllFriends((res.friends || []).filter(f => f.accepted)))
      .catch(() => {})
  }, [])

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

  useEffect(() => { if (m?.countdown > 0) { reps.current = 0; savedEnd.current = false } }, [m?.countdown > 0])

  useEffect(() => {
    if (m?.left === 0 && reps.current > 0 && !savedEnd.current) {
      savedEnd.current = true
      const n = reps.current
      api('/workouts', { exercise: m.exercise, reps: n, seconds: Math.max(60, n) })
        .then(() => { toast(`Squad match saved! +${n} XP`); onSaved?.() })
        .catch(() => {})
    }
  }, [m?.left])

  const sendInvite = async username => {
    if (!m) {
      const created = await api('/party', { exercise, public: false }, 'POST').catch(fail)
      if (!created) return
      setM(created)
      api(`/party/${created.id}/invite`, { username })
        .then(() => { toast(`Invite sent to ${username}!`); setInviteOpen(false) })
        .catch(fail)
      return
    }
    api(`/party/${m.id}/invite`, { username })
      .then(() => { toast(`Invite sent to ${username} (notification delivered)!`); setInviteOpen(false) })
      .catch(fail)
  }

  useEffect(() => {
    if (!quick || !m || m.countdown != null) return
    if (m.members.length > 1) { if (m.host) call(`/party/${m.id}/start`); return }
    const t = setTimeout(() => { setQuick(false); setM(null); setBot(true) }, 10000)
    return () => clearTimeout(t)
  }, [quick, m?.id, m?.members.length, m?.countdown])

  const members = m?.members || [{ username: user.username, gender: user.gender, me: true }]
  const board = [...members].sort((a, b) => (b.reps || 0) - (a.reps || 0))
  const onlineNames = new Set(onlineFriends.map(f => f.username))

  if (bot) return <BotDuel user={user} exercise={exercise} onSaved={onSaved} onExit={() => setBot(false)} />

  if (m && m.left > 0) {
    return (
      <>
        <Workout gender={user.gender} onSaved={onSaved} fixed={m.exercise} over={false} onReps={n => (reps.current = n)} />
        <div className="versus" role="status">
          <span className="text-xs uppercase tracking-wider text-mute">
            {m.countdown ? `Get ready: ${m.countdown}s · Start camera!` : `${m.left}s remaining`}
          </span>
          {board.map(p => (
            <b key={p.username}>{p.username}: {p.me ? Math.max(p.reps, reps.current) : p.reps}</b>
          ))}
        </div>
      </>
    )
  }

  return (
    <section className="lobbyroom">
      <div className="stage lobby-stage relative">
        <aside className="friendbar">
          <b>Friends</b>
          {allFriends.map(f => <button key={f.username} onClick={() => sendInvite(f.username)}><i className={onlineNames.has(f.username) ? 'on' : ''} />{f.username}<span>Invite</span></button>)}
          {!allFriends.length && <a href="#/friends">Add friends to invite them</a>}
        </aside>
        <button className="quick" onClick={() => { setQuick(true); call('/party', { exercise }) }}>{quick ? 'Finding a rival…' : 'QUICK MATCH 1v1'}</button>
        <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <span className="badge emerald !bg-black/60"><i className="live-dot" />{members.length}/4 Squad Slots</span>
            <span className="badge gold !bg-black/60">{NAMES[m?.exercise || exercise]}</span>
          </div>
          <button className="btn-ghost !py-1.5 !px-3.5 !text-xs !bg-black/60" onClick={() => setInviteOpen(v => !v)}>
            <IconPlus size={14} /> Invite Friend to Empty Slot
          </button>
        </div>
        <Canvas camera={{ position: [0, 0.72, 5.3], fov: 42 }}>
          <ambientLight intensity={1} />
          <directionalLight position={[2, 4, 4]} intensity={2} />
          <pointLight position={[-3, 2, 2]} color="#ffb547" intensity={10} />
          <group position={[0, 0, 17]}><BackWallBillboard /><ArenaFX /></group>
          <mesh position={[0, -1.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 12]} /><meshStandardMaterial color="#121726" /></mesh>
          {[0, 1, 2, 3].map(i => {
            const p = members[i]
            const x = [-0.65, 0.65, -1.8, 1.8][i]
            return (
              <group key={i} position={[x, 0, i > 1 ? -0.55 : 0]} onClick={() => !p && setInviteOpen(true)}>
                {p ? (
                  <><Rig female={p.gender === 'female'} style={p.style} /><Label text={p.username + (p.me ? ' (you)' : '')} online /></>
                ) : (
                  <><mesh position={[0, -0.97, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.38, 0.46, 40]} /><meshBasicMaterial color="#ffb547" transparent opacity={0.75} /></mesh><Label text="+ Invite slot" /></>
                )}
              </group>
            )
          })}
        </Canvas>
      </div>

      {inviteOpen && (
        <div className="panel glow-card space-y-3">
          <div className="flex items-center justify-between">
            <b className="text-base flex items-center gap-2"><IconUsers size={18} className="text-gold" /> Invite Accepted Friends</b>
            <button className="btn-ghost !py-1 !px-3 !text-xs" onClick={() => setInviteOpen(false)}>Close</button>
          </div>
          {allFriends.length ? (
            <div className="flex flex-wrap gap-2">
              {allFriends.map(f => {
                const isOnline = onlineNames.has(f.username)
                return (
                  <button key={f.username} className="btn-ghost !py-2 !px-4 !text-xs" onClick={() => sendInvite(f.username)}>
                    <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                    Invite {f.username} {isOnline ? '(Online)' : '(Send alert)'}
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="text-sm text-mute m-0">You have no accepted friends yet. Visit Friends to add an athlete by username first.</p>
          )}
        </div>
      )}

      <div className="lobby-bar">
        {error && <p role="alert" className="text-rose-300 text-sm w-full text-center">{error}</p>}
        {!m ? (
          <>
            <div className="chips">
              {Object.entries(NAMES).map(([k, n]) => (
                <button key={k} aria-pressed={exercise === k} onClick={() => setExercise(k)}>{n}</button>
              ))}
            </div>
            <button className="btn !px-8 !py-3.5" onClick={() => call('/party', { exercise })}><IconSwords size={18} /> QUICK MATCH</button>
            <button className="btn-ghost" onClick={() => call('/party', { exercise, public: false })}>Create Private Squad</button>
          </>
        ) : (
          <>
            <span className="badge gold">{NAMES[m.exercise]} · {members.length}/4</span>
            {m.host ? <button className="btn !px-8 !py-3.5" onClick={() => call(`/party/${m.id}/start`)}><IconSwords size={18} /> START BATTLE</button> : <span className="text-mute">Waiting for host to start…</span>}
            <button className="btn-ghost" onClick={() => setM(null)}>Leave Lobby</button>
          </>
        )}
      </div>

      {m?.left === 0 && (
        <div className="panel glow-card text-center space-y-2">
          <h3 className="text-xl flex items-center justify-center gap-2"><IconTrophy size={20} className="text-gold" /> Battle Results</h3>
          <ol className="space-y-1 list-none p-0">
            {board.map((p, i) => (
              <li key={p.username} className="text-base font-bold">
                #{i + 1} {p.username}: <span className="text-gold">{p.reps} reps</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
