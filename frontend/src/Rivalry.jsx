import { useEffect, useRef, useState } from 'react'
import { api } from './api'
import Workout from './Workout'
import Avatar from './Avatar'

const NAMES = { squat: 'Squats', pushup: 'Push-ups', curl: 'Curls' }

export default function Rivalry({ user, onSaved }) {
  const [exercise, setExercise] = useState('squat'), [seconds, setSeconds] = useState(60)
  const [m, setM] = useState(null), [past, setPast] = useState([]), [error, setError] = useState('')
  const reps = useRef(0), fail = e => setError(e.message)
  useEffect(() => { if (!m) api('/duels').then(setPast).catch(fail) }, [m === null])
  useEffect(() => {
    if (!m?.id || m.result) return
    const t = setTimeout(() => {
      const running = m.opponent && m.countdown === 0
      const call = running && reps.current > m.you ? api(`/duels/${m.id}/score`, { reps: reps.current }) : api(`/duels/${m.id}`)
      call.then(setM).catch(e => { fail(e); setM({ ...m }) })
    }, 1000)
    return () => clearTimeout(t)
  }, [m])
  const find = () => { reps.current = 0; setError(''); api('/duels', { exercise, seconds }).then(setM).catch(fail) }
  const leave = () => { if (m && !m.opponent) api(`/duels/${m.id}`, undefined, 'DELETE').catch(() => {}); setM(null) }
  const chips = (list, value, set, label) => <div className="chips">{list.map(([k, n]) => <button key={k} aria-pressed={value === k} onClick={() => set(k)}>{n ?? label(k)}</button>)}</div>

  if (m?.opponent && !m.result) return (<>
    <Workout gender={user.gender} onSaved={onSaved} fixed={m.exercise} over={m.left === 0} onReps={n => reps.current = n} />
    <div className="rival"><Avatar gender={m.opponent_gender} demo={m.exercise} /></div>
    <div className="versus" role="status"><b>You {Math.max(m.you, reps.current)}</b>
      <span>{m.countdown ? `Get ready: ${m.countdown}. Press Start workout` : m.left ? `${m.left}s left` : 'Counting…'}</span><b>{m.opponent} {m.them}</b></div></>)

  const wins = past.filter(p => p.result === 'win').length, losses = past.filter(p => p.result === 'loss').length
  return (
    <section className="space-y-4 text-center"><h2>Quick Rivalry</h2><p>Record: {wins} wins, {losses} losses</p>{error && <p role="alert">{error}</p>}
      {m?.result ? <><p className="num text-4xl">{m.result === 'win' ? '🏆 You win!' : m.result === 'loss' ? 'You lost. Go again!' : 'Draw!'}</p><p>You {m.you}, {m.opponent} {m.them}</p><button className="chunk" onClick={() => { setM(null); find() }}>Find another</button></>
        : m ? <><p className="text-6xl animate-pulse">⚔️</p><p>Looking for a player… keep this page open. Ask a friend to pick the same exercise and time.</p><button className="underline" onClick={leave}>Cancel</button></>
        : <>{chips(Object.entries(NAMES), exercise, setExercise)}{chips([[60], [90], [120]], seconds, setSeconds, s => s + ' seconds')}<button className="chunk" onClick={find}>Find opponent</button></>}
      <ul>{past.slice(0, 5).map(p => <li key={p.id}>{NAMES[p.exercise]} vs {p.opponent}: {p.you} to {p.them} ({p.result})</li>)}</ul>
    </section>)
}
