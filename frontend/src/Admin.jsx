import { useEffect, useState } from 'react'
import { api } from './api'
import { useToast } from './ui'

export default function Admin() {
  const toast = useToast()
  const [users, setUsers] = useState([]), [msg, setMsg] = useState(''), [q, setQ] = useState('')
  const load = () => api('/admin/overview').then(setUsers).catch(e => setMsg(e.message))
  useEffect(() => { load() }, [])
  const act = (u, action) => api(`/admin/users/${u.id}`, { action })
    .then(() => { const m = `${action} done for ${u.username}`; setMsg(m); toast(m); load() })
    .catch(e => setMsg(e.message))

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="!m-0">Admin Moderation Center</h2>
        <span className="badge gold">{users.length} registered users</span>
      </div>
      <input className="field max-w-md" placeholder="Search username or email…" value={q} onChange={e => setQ(e.target.value)} />
      {msg && <p role="status" className="text-sm text-emerald">{msg}</p>}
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
  )
}
