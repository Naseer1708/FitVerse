import { useEffect, useState } from 'react'
import { api } from './api'

export default function Admin() {
  const [users, setUsers] = useState([]), [msg, setMsg] = useState(''), [q, setQ] = useState('')
  const load = () => api('/admin/overview').then(setUsers).catch(e => setMsg(e.message))
  useEffect(() => { load() }, [])
  const act = (u, action) => api(`/admin/users/${u.id}`, { action }).then(() => { setMsg(`${action} done for ${u.username}`); load() }).catch(e => setMsg(e.message))
  return (
    <section className="space-y-3"><h2>Admin: {users.length} users</h2><input className="field" placeholder="Search name or email" value={q} onChange={e => setQ(e.target.value)} />
      <p role="status">{msg}</p><div className="overflow-x-auto"><table className="w-full text-left whitespace-nowrap">
        <thead><tr>{['User', 'Email', 'Country', 'Workouts', 'Reps', 'Reports', ''].map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{users.filter(u => (u.username + u.email).includes(q.toLowerCase())).map(u => <tr key={u.id}>
          <td>{u.username}{u.blocked && ' (blocked)'}</td><td>{u.email}</td><td>{u.country}</td><td>{u.workouts}</td><td>{u.reps}</td><td>{u.reports}</td>
          <td>{u.role !== 'admin' && <span className="flex gap-3"><button className="underline" onClick={() => act(u, 'warn')}>Warn</button>
            <button className="underline" onClick={() => act(u, u.blocked ? 'unblock' : 'block')}>{u.blocked ? 'Unblock' : 'Block'}</button></span>}</td></tr>)}</tbody></table></div>
    </section>)
}
