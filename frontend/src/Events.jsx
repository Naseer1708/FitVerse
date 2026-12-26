import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import { useToast } from './ui'

export function Countdown({ start, end }) {
  const [t, setT] = useState(Date.now())
  useEffect(() => { const id = setInterval(() => setT(Date.now()), 1000); return () => clearInterval(id) }, [])
  const live = t >= new Date(start)
  const left = Math.max(0, Math.floor((new Date(live ? end : start) - t) / 1000))
  if (t >= new Date(end)) return <span className="badge">Finished</span>
  return (
    <span className={`badge ${live ? 'emerald' : 'gold'} num`}>
      {live && <i className="live-dot" />}
      {live ? 'LIVE · ends in ' : 'Starts in '}
      {Math.floor(left / 86400)}d {new Date(left * 1000).toISOString().slice(11, 19)}
    </span>
  )
}

const when = d => new Date(d).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export function NextEvent() {
  const [e, setE] = useState(null)
  useEffect(() => { api('/events').then(list => setE(list.find(x => new Date(x.end) > new Date()))).catch(() => {}) }, [])
  return e ? (
    <Link to="/events" className="panel glow-card banner my-4">
      <span className="text-base">🏆 Next Event: <span className="text-gold">{e.title}</span></span>
      <Countdown {...e} />
    </Link>
  ) : null
}

export default function Events({ user }) {
  const toast = useToast()
  const [list, setList] = useState(null), [msg, setMsg] = useState('')
  const load = () => api('/events').then(setList).catch(e => setMsg(e.message))
  useEffect(() => { load() }, [])

  function create(ev) {
    ev.preventDefault()
    const form = ev.target, f = Object.fromEntries(new FormData(form))
    api('/admin/events', { ...f, minutes: Number(f.minutes), starts_at: new Date(f.starts_at).toISOString() })
      .then(() => { form.reset(); toast('Competition published!'); setMsg('Competition published'); load() })
      .catch(e => setMsg(e.message))
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="!m-0">Competitions & Weekly Clash</h2>
        <span className="badge gold">Sundays · 6–9 AM IST</span>
      </div>
      {msg && <p role="status" className="text-sm text-emerald">{msg}</p>}

      {user.role === 'admin' && (
        <form className="panel grid sm:grid-cols-2 gap-3" onSubmit={create}>
          <label className="text-sm"><span className="block mb-1 text-mute">Title</span><input className="field" name="title" required minLength="3" maxLength="60" /></label>
          <label className="text-sm"><span className="block mb-1 text-mute">Exercise</span><select className="field" name="exercise"><option value="any">Any</option><option value="squat">Squats</option><option value="pushup">Push-ups</option><option value="curl">Curls</option></select></label>
          <label className="text-sm"><span className="block mb-1 text-mute">Starts (local time)</span><input className="field" type="datetime-local" name="starts_at" required /></label>
          <label className="text-sm"><span className="block mb-1 text-mute">Duration (minutes)</span><input className="field" type="number" name="minutes" defaultValue="180" min="10" max="10080" required /></label>
          <button className="btn sm:col-span-2">Publish competition</button>
        </form>
      )}

      {!list ? <div className="skeleton h-32" /> : (
        <div className="grid md:grid-cols-2 gap-4">
          {list.map(e => (
            <article key={e.id ?? 'weekly'} className="panel tilt-card space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-xl">{e.title}</h3>
                  <p className="text-xs text-mute mt-0.5">{when(e.start)} → {when(e.end)} · {e.exercise === 'any' ? 'all exercises' : e.exercise}</p>
                </div>
                <Countdown {...e} />
              </div>
              {e.leaders.length ? (
                <ol className="space-y-1 text-sm bg-black/25 rounded-xl p-3 border border-white/5">
                  {e.leaders.map((l, i) => (
                    <li key={l.username} className="flex justify-between">
                      <span>{['🥇', '🥈', '🥉', '4.', '5.'][i]} {l.username}</span>
                      <b className="text-gold">{l.reps} reps</b>
                    </li>
                  ))}
                </ol>
              ) : <p className="text-sm text-mute">No reps recorded yet — be the first on the board!</p>}
              <div className="flex items-center gap-3 pt-1">
                <Link className="btn !py-2 !px-4 !text-xs" to="/workout">Train now →</Link>
                {user.role === 'admin' && e.id && (
                  <button className="btn-ghost !py-2 !px-3.5 !text-xs" onClick={() => api(`/admin/events/${e.id}`, undefined, 'DELETE').then(load)}>Delete</button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
