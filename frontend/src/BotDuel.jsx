import { useEffect, useRef, useState } from 'react'
import Workout from './Workout'
import Avatar from './Avatar'
import { api } from './api'

export default function BotDuel({ user, exercise, onSaved, onExit }) {
  const [t, setT] = useState(-8), reps = useRef(0), pace = useRef(2.5 + Math.random() * 2)
  useEffect(() => { const id = setInterval(() => setT(x => Math.min(60, x + 1)), 1000); return () => clearInterval(id) }, [])
  const bot = Math.max(0, Math.floor(t / pace.current)), done = t >= 60
  useEffect(() => { if (done && reps.current) api('/workouts', { exercise, reps: reps.current, seconds: Math.max(60, reps.current) }).then(onSaved).catch(() => {}) }, [done])
  if (done) return <section className="text-center space-y-3"><h2>{reps.current > bot ? 'You win!' : reps.current === bot ? 'Draw!' : 'Bot wins'}</h2><p>You {reps.current}, Bot {bot}</p><button className="btn" onClick={onExit}>Back to lobby</button></section>
  return (<><Workout gender={user.gender} onSaved={onSaved} fixed={exercise} over={false} onReps={n => (reps.current = n)} />
    <div className="rival"><Avatar gender="male" demo={exercise} /></div>
    <div className="versus"><span>{t < 0 ? `No player found. Bot duel in ${-t}. Press Start` : `${60 - t}s left`}</span><b>You {reps.current}</b><b>Bot {bot}</b><button onClick={onExit}>Quit</button></div></>)
}
