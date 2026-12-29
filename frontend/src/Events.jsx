import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import { ContestBadgeSvg, IconArrowRight, IconClock, IconCrown } from './Icons'

export function Countdown({ start, end }) {
  const [t, setT] = useState(Date.now())
  useEffect(() => { const id = setInterval(() => setT(Date.now()), 1000); return () => clearInterval(id) }, [])
  const live = t >= new Date(start)
  const left = Math.max(0, Math.floor((new Date(live ? end : start) - t) / 1000))
  if (t >= new Date(end)) return <span className="badge">Finished</span>
  return (
    <span className={`badge ${live ? 'emerald' : 'gold'} num`}>
      {live && <i className="live-dot" />}
      <IconClock size={13} />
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
    <Link to={`/events/${e.id ?? 'weekly'}`} className="panel glow-card flex flex-wrap items-center justify-between gap-3 no-underline text-white">
      <span className="text-base font-bold">{e.title}</span>
      <Countdown {...e} />
    </Link>
  ) : null
}

// Public Contests Page — ZERO admin controls exposed here (admin creation lives strictly inside /admin)!
export default function Events() {
  const [list, setList] = useState(null), [msg, setMsg] = useState('')
  useEffect(() => { api('/events').then(setList).catch(e => setMsg(e.message)) }, [])

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="!m-0">Contests & Weekly Badges</h2>
          <p className="text-sm text-mute m-0 mt-0.5">Join any live or upcoming contest to race on the badge track and win its crown.</p>
        </div>
        <span className="badge gold">Weekly Clash · Sun 6–9 AM IST</span>
      </div>
      {msg && <p role="status" className="text-sm text-rose-300">{msg}</p>}

      {!list ? <div className="skeleton h-40" /> : (
        <div className="grid md:grid-cols-2 gap-4">
          {list.map(e => {
            const slug = e.id ?? 'weekly'
            return (
              <article key={slug} className="panel card-accent tilt-card space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <ContestBadgeSvg name={e.title} size={58} />
                    <div>
                      <h3 className="text-xl m-0">{e.title}</h3>
                      <p className="text-xs text-mute m-0 mt-0.5">{when(e.start)} → {when(e.end)} · {e.exercise === 'any' ? 'all exercises' : e.exercise}</p>
                    </div>
                  </div>
                  <Countdown {...e} />
                </div>

                {e.leaders.length ? (
                  <ol className="space-y-1.5 text-sm bg-black/25 rounded-xl p-3 border border-white/10 m-0 list-none">
                    {e.leaders.map((l, i) => (
                      <li key={l.username} className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          {i === 0 ? <IconCrown size={15} className="text-gold" /> : <span className="text-xs text-mute w-4">#{i + 1}</span>}
                          {l.username}
                        </span>
                        <b className="text-gold num">{l.reps} reps</b>
                      </li>
                    ))}
                  </ol>
                ) : <p className="text-sm text-mute m-0">Be the first athlete on the badge track!</p>}

                <Link className="btn" to={`/events/${slug}`}>
                  Start Contest <IconArrowRight size={16} />
                </Link>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
