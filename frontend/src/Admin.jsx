import { useEffect, useRef, useState } from 'react'
import { api } from './api'
import { useToast } from './ui'
import { IconUsers, IconCalendar, IconShield, IconChart, IconWarning, IconCheck } from './Icons'

// ALL admin capabilities live strictly inside this panel — never exposed on public pages!
export default function Admin() {
  const toast = useToast()
  const [tab, setTab] = useState('users')
  const [users, setUsers] = useState([])
  const [events, setEvents] = useState([])
  const [msg, setMsg] = useState('')
  const [q, setQ] = useState('')
  const dateInputRef = useRef()

  const load = () => {
    api('/admin/overview').then(setUsers).catch(e => setMsg(e.message))
    api('/events').then(setEvents).catch(() => {})
  }
  useEffect(() => { load() }, [])

  const act = (u, action) => api(`/admin/users/${u.id}`, { action })
    .then(() => { const m = `${action} sent to ${u.username}`; setMsg(m); toast(m); load() })
    .catch(e => setMsg(e.message))

  function createEvent(ev) {
    ev.preventDefault()
    const form = ev.target, f = Object.fromEntries(new FormData(form))
    api('/admin/events', { ...f, minutes: Number(f.minutes), starts_at: new Date(f.starts_at).toISOString() })
      .then(() => { form.reset(); toast('Competition published & users notified!'); setMsg('Competition published'); load() })
      .catch(e => setMsg(e.message))
  }

  const totalReps = users.reduce((s, u) => s + (u.reps || 0), 0)
  const totalReports = users.reduce((s, u) => s + (u.reports || 0), 0)
  const blockedCount = users.filter(u => u.blocked).length

  return (
    <div className="space-y-5">
      {/* Feature Hub Cards strictly inside Admin Panel */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ['users', IconUsers, 'User Moderation', `${users.length} registered athletes`],
          ['events', IconCalendar, 'Contest Manager', `${events.length} active/scheduled`],
          ['reports', IconWarning, 'Safety Reports', `${totalReports} flagged messages`],
          ['analytics', IconChart, 'Platform Stats', `${totalReps.toLocaleString()} total reps`],
        ].map(([key, Ico, title, sub]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`panel text-left cursor-pointer ${tab === key ? 'glow-card !border-[#ffb547]' : ''}`}
          >
            <div className="w-10 h-10 rounded-xl grid place-items-center bg-[#ffb547]/15 text-gold mb-2"><Ico size={20} /></div>
            <b className="block text-base">{title}</b>
            <span className="text-xs text-mute">{sub}</span>
          </button>
        ))}
      </div>

      {msg && <p role="status" className="text-sm text-emerald bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3">{msg}</p>}

      {tab === 'users' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="!m-0 flex items-center gap-2"><IconShield size={20} className="text-gold" /> User Moderation</h2>
            <input className="field max-w-xs" placeholder="Search username or email…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <div className="overflow-x-auto">
            <table className="whitespace-nowrap">
              <thead><tr>{['User', 'Email', 'Country', 'Workouts', 'Reps', 'Reports', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {users.filter(u => (u.username + u.email).includes(q.toLowerCase())).map(u => (
                  <tr key={u.id}>
                    <td className="font-semibold">{u.username} {u.blocked && <span className="badge rose !text-[10px]">blocked</span>}</td>
                    <td className="text-mute">{u.email}</td>
                    <td>{u.country}</td>
                    <td>{u.workouts}</td>
                    <td className="text-gold font-bold">{u.reps}</td>
                    <td>{u.reports > 0 ? <span className="badge rose">{u.reports}</span> : 0}</td>
                    <td>
                      {u.role !== 'admin' && (
                        <span className="flex gap-2">
                          <button className="btn-ghost !py-1 !px-3 !text-xs" onClick={() => act(u, 'warn')}>Warn</button>
                          <button className="btn-ghost !py-1 !px-3 !text-xs" onClick={() => act(u, u.blocked ? 'unblock' : 'block')}>
                            {u.blocked ? 'Unblock' : 'Block'}
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'events' && (
        <section className="space-y-5">
          <h2 className="!m-0 flex items-center gap-2"><IconCalendar size={20} className="text-gold" /> Schedule New Contest</h2>
          <form className="grid sm:grid-cols-2 gap-4" onSubmit={createEvent}>
            <label className="text-sm">
              <span className="block mb-1 text-mute font-medium">Contest Title</span>
              <input className="field" name="title" required minLength="3" maxLength="60" placeholder="Weekend Squat Showdown" />
            </label>
            <label className="text-sm">
              <span className="block mb-1 text-mute font-medium">Exercise</span>
              <select className="field" name="exercise">
                <option value="any">Any Exercise</option>
                <option value="squat">Squats</option>
                <option value="pushup">Push-ups</option>
                <option value="curl">Bicep Curls</option>
                <option value="lunge">Lunges</option>
                <option value="press">Shoulder Press</option>
                <option value="jj">Jumping Jacks</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="block mb-1 text-mute font-medium">Start Date & Time (Calendar Picker)</span>
              <div className="flex gap-2">
                <input
                  ref={dateInputRef}
                  className="field flex-1"
                  type="datetime-local"
                  name="starts_at"
                  required
                  onClick={e => e.currentTarget.showPicker?.()}
                />
                <button
                  type="button"
                  className="btn-ghost !px-3.5"
                  onClick={() => dateInputRef.current?.showPicker?.() || dateInputRef.current?.focus()}
                  title="Open Calendar"
                >
                  <IconCalendar size={18} />
                </button>
              </div>
            </label>
            <label className="text-sm">
              <span className="block mb-1 text-mute font-medium">Duration (minutes)</span>
              <input className="field" type="number" name="minutes" defaultValue="180" min="10" max="10080" required />
            </label>
            <button className="btn sm:col-span-2">Publish Contest & Notify All Users</button>
          </form>

          <div className="space-y-2">
            <h3 className="text-base font-bold">Manage Scheduled Contests</h3>
            {events.map(e => (
              <div key={e.id ?? 'weekly'} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div>
                  <b className="text-sm">{e.title}</b>
                  <span className="text-xs text-mute block">{new Date(e.start).toLocaleString()} · {e.exercise}</span>
                </div>
                {e.id ? (
                  <button className="btn-danger !py-1.5 !px-3 !text-xs" onClick={() => api(`/admin/events/${e.id}`, undefined, 'DELETE').then(load)}>Delete</button>
                ) : <span className="badge gold">Recurring</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'reports' && (
        <section className="space-y-3">
          <h2 className="!m-0">Flagged Users & Safety Queue</h2>
          {users.filter(u => u.reports > 0).length ? users.filter(u => u.reports > 0).map(u => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30">
              <div><b>{u.username}</b> <span className="text-xs text-mute">({u.email})</span><span className="badge rose ml-2">{u.reports} reports</span></div>
              <div className="flex gap-2">
                <button className="btn-ghost !py-1.5 !px-3 !text-xs" onClick={() => act(u, 'warn')}>Send Warning</button>
                <button className="btn-danger !py-1.5 !px-3 !text-xs" onClick={() => act(u, u.blocked ? 'unblock' : 'block')}>{u.blocked ? 'Unblock' : 'Block'}</button>
              </div>
            </div>
          )) : <p className="text-sm text-emerald flex items-center gap-2"><IconCheck size={16} /> Clean queue — zero reported users right now.</p>}
        </section>
      )}

      {tab === 'analytics' && (
        <section className="grid sm:grid-cols-3 gap-4">
          <div className="panel"><b className="num text-3xl text-gold">{users.length}</b><span className="block text-xs text-mute mt-1">Total Athletes</span></div>
          <div className="panel"><b className="num text-3xl text-emerald">{totalReps.toLocaleString()}</b><span className="block text-xs text-mute mt-1">Total Verified Reps</span></div>
          <div className="panel"><b className="num text-3xl text-rose-300">{blockedCount}</b><span className="block text-xs text-mute mt-1">Blocked Accounts</span></div>
        </section>
      )}
    </div>
  )
}
