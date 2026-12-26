import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'

export function Countdown({ start, end }) {
  const [t, setT] = useState(Date.now())
  useEffect(() => { const id = setInterval(() => setT(Date.now()), 1000); return () => clearInterval(id) }, [])
  const live = t >= new Date(start), left = Math.max(0, Math.floor((new Date(live ? end : start) - t) / 1000))
  if (t >= new Date(end)) return <b>Finished</b>
  return <b className="num">{live ? 'LIVE, ends in ' : 'Starts in '}{Math.floor(left / 86400)}d {new Date(left * 1000).toISOString().slice(11, 19)}</b>
}
const when = d => new Date(d).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export function NextEvent() {
  const [e, setE] = useState(null)
  useEffect(() => { api('/events').then(list => setE(list.find(x => new Date(x.end) > new Date()))).catch(() => {}) }, [])
  return e ? <Link to="/events" className="panel banner"><span>🏆 {e.title}</span><Countdown {...e} /></Link> : null
}

export default function Events({ user }) {
  const [list, setList] = useState(null), [msg, setMsg] = useState('')
  const load = () => api('/events').then(setList).catch(e => setMsg(e.message))
  useEffect(() => { load() }, [])
  function create(ev) {
    ev.preventDefault()
    const form = ev.target, f = Object.fromEntries(new FormData(form))
    api('/admin/events', { ...f, minutes: Number(f.minutes), starts_at: new Date(f.starts_at).toISOString() })
      .then(() => { form.reset(); setMsg('Competition published'); load() }).catch(e => setMsg(e.message))
  }
  return (
    <section className="space-y-4"><h2>Competitions</h2><p role="status">{msg}</p>
      {user.role === 'admin' && <form className="panel grid sm:grid-cols-2 gap-3" onSubmit={create}>
        <label>Title<input className="field" name="title" required minLength="3" maxLength="60" /></label>
        <label>Exercise<select className="field" name="exercise"><option value="any">Any</option><option value="squat">Squats</option><option value="pushup">Push-ups</option><option value="curl">Curls</option></select></label>
        <label>Starts (your local time)<input className="field" type="datetime-local" name="starts_at" required /></label>
        <label>Length in minutes<input className="field" type="number" name="minutes" defaultValue="180" min="10" max="10080" required /></label>
        <button className="btn sm:col-span-2">Publish competition</button></form>}
      {!list ? <p>Loading…</p> : list.map(e => <article key={e.id ?? 'weekly'} className="panel">
        <h3 className="text-xl font-bold">{e.title}</h3><p>{when(e.start)} to {when(e.end)} · {e.exercise === 'any' ? 'all exercises' : e.exercise}</p>
        <Countdown {...e} />
        <ol>{e.leaders.map((l, i) => <li key={l.username}>{i + 1}. {l.username}: {l.reps} reps</li>)}</ol>
        <div className="flex gap-4 mt-2"><Link className="underline" to="/workout">Train now</Link>
          {user.role === 'admin' && e.id && <button className="underline" onClick={() => api(`/admin/events/${e.id}`, undefined, 'DELETE').then(load)}>Delete</button>}</div></article>)}
    </section>)
}
