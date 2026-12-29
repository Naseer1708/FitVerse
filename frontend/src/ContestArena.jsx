import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from './api'
import Workout from './Workout'
import { ContestBadgeSvg, IconCrown, IconTrophy, IconDumbbell, IconClock, IconRefresh } from './Icons'

export default function ContestArena({ user, onSaved }) {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [training, setTraining] = useState(false)
  const [err, setErr] = useState('')
  const [nowMs, setNowMs] = useState(Date.now())

  const load = () => api(`/events/${id || 'weekly'}`).then(setData).catch(e => setErr(e.message))
  useEffect(() => {
    load()
    const poll = setInterval(load, 5000)
    const clock = setInterval(() => setNowMs(Date.now()), 1000)
    return () => { clearInterval(poll); clearInterval(clock) }
  }, [id])

  if (err) return <section><p role="alert" className="text-rose-300">{err}</p></section>
  if (!data) return <div className="space-y-4"><div className="skeleton h-48" /><div className="skeleton h-64" /></div>

  const live = nowMs >= new Date(data.start) && nowMs < new Date(data.end)
  const upcoming = nowMs < new Date(data.start)
  const left = Math.max(0, Math.floor((new Date(live ? data.end : data.start) - nowMs) / 1000))
  const timer = `${Math.floor(left / 86400)}d ${new Date(left * 1000).toISOString().slice(11, 19)}`
  const fixedEx = data.exercise && data.exercise !== 'any' ? data.exercise : null

  if (training) {
    return (
      <Workout
        gender={user.gender}
        fixed={fixedEx}
        onSaved={() => { onSaved?.(); load(); setTraining(false) }}
      />
    )
  }

  return (
    <div className="space-y-5">
      {/* Contest Hero with Custom Weekly Badge */}
      <section className="glow-card flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <ContestBadgeSvg name={data.title} color={data.earned_badge ? '#2ce6a8' : '#ffb547'} size={86} />
          <div className="space-y-1.5">
            <div className="flex flex-wrap gap-2">
              <span className={`badge ${live ? 'emerald' : upcoming ? 'gold' : ''}`}>
                {live && <i className="live-dot" />}
                <IconClock size={13} /> {live ? `LIVE · ${timer}` : upcoming ? `Starts in ${timer}` : 'Finished'}
              </span>
              <span className="badge violet">{data.exercise === 'any' ? 'All 6 Exercises' : data.exercise}</span>
            </div>
            <h2 className="!m-0 !text-2xl md:!text-3xl">{data.title}</h2>
            <p className="text-sm text-mute m-0">
              Official Badge: <b className="text-gold">{data.badge_name}</b>
              {data.crown_holder ? <> · Crown held by <b className="text-emerald">{data.crown_holder}</b></> : ' · Claim the first crown!'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button className="btn-ghost !py-2.5" onClick={load}><IconRefresh size={16} /> Refresh</button>
          {!data.finished && (
            <button className="btn" onClick={() => setTraining(true)}>
              <IconDumbbell size={18} /> Join & Start Contest Workout
            </button>
          )}
        </div>
      </section>

      {/* Live Badge Race Progress Bar */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="!m-0 flex items-center gap-2"><IconTrophy size={20} className="text-gold" /> Live Badge Race</h2>
            <p className="text-xs text-mute m-0 mt-0.5">Whoever leads wears the crown on the race track. Surpass them in reps to take the badge crown live!</p>
          </div>
          <span className="badge gold">Goal: {data.target_reps} reps</span>
        </div>

        <div className="race-track">
          <div className="race-line">
            {data.leaders.slice(0, 8).map(p => {
              const pct = Math.min(96, Math.max(4, (p.reps / Math.max(1, data.target_reps)) * 96))
              return (
                <div key={p.user_id} className="race-runner" style={{ left: `${pct}%`, zIndex: p.crown ? 10 : p.me ? 8 : 3 }}>
                  {p.crown && <IconCrown size={18} className="text-[#ffb547] mb-0.5 drop-shadow" />}
                  <div className={`race-dot ${p.crown ? 'leader' : p.me ? 'me' : ''}`} title={`${p.username}: ${p.reps} reps`}>
                    {p.username.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="text-[10px] font-bold text-white whitespace-nowrap mt-0.5 bg-black/70 px-1.5 rounded">
                    {p.username} · {p.reps}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="race-finish">
            <ContestBadgeSvg name={data.title} size={48} color="#ffb547" />
          </div>
        </div>

        {data.earned_badge && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/35 p-3 flex items-center gap-3 text-sm">
            <IconCrown size={20} className="text-gold" />
            <span>You currently hold the <b className="text-emerald">{data.badge_name}</b> crown with <b>{data.me_reps} reps</b>! Keep pushing to defend it.</span>
          </div>
        )}
      </section>

      {/* Contest-specific Leaderboard */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="!m-0">Contest Standings</h2>
          <span className="badge">{data.leaders.length} Athletes</span>
        </div>
        {!data.leaders.length ? (
          <p className="text-sm text-mute py-6 text-center">No reps logged in this contest window yet. Click <b>Join & Start Contest Workout</b> to take the crown first!</p>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead><tr><th>Rank</th><th>Athlete</th><th>Reps</th><th>Progress to Badge</th><th>Status</th></tr></thead>
              <tbody>
                {data.leaders.map((p, i) => (
                  <tr key={p.user_id} className={p.me ? 'bg-[#ffb547]/10 font-bold' : ''}>
                    <td>#{i + 1}</td>
                    <td className="flex items-center gap-2">
                      {p.crown && <IconCrown size={15} className="text-gold" />}
                      {p.username}
                      {p.me && <span className="badge emerald !text-[10px]">You</span>}
                    </td>
                    <td className="num text-gold font-bold">{p.reps}</td>
                    <td className="min-w-[160px]"><progress value={p.reps} max={data.target_reps} /></td>
                    <td>{p.crown ? <span className="badge gold">Badge Holder</span> : <span className="text-xs text-mute">Chasing</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
