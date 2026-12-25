import { useEffect, useState } from 'react'
import { api } from './api'

const rows = { score: 'Score', streak: 'Day streak', squat: 'Squats', pushup: 'Push-ups', curl: 'Curls' }

export default function Friends({ tick }) {
  const [data, setData] = useState(null), [msg, setMsg] = useState('')
  const load = () => api('/friends').then(setData).catch(e => setMsg(e.message))
  useEffect(() => { load() }, [tick])
  const act = (path, body, method) => api(path, body, method).then(() => { setMsg(''); load() }).catch(e => setMsg(e.message))
  return (
    <section className="mt-8 space-y-3"><h2 className="text-xl">Friends</h2>
      {data && <p>Your streak: {data.me.streak} days</p>}
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); act('/friends/requests', Object.fromEntries(new FormData(e.target))); e.target.reset() }}>
        <input className="field" name="username" required placeholder="Friend’s username" /><button className="btn">Send request</button></form>
      {msg && <p role="alert" className="text-red-400">{msg}</p>}
      {data && !data.friends.length && <p>No friends yet. Send a request by username.</p>}
      {data?.friends.map(f => <div key={f.id} className="border-t border-[#e6e0f5] pt-3">
        <strong>{f.username}</strong> {!f.accepted && (f.incoming ? 'wants to be friends' : 'has not replied yet')}
        {f.stats && <table className="w-full text-left"><thead><tr><th /><th>You</th><th>{f.username}</th></tr></thead>
          <tbody>{Object.entries(rows).map(([k, label]) => <tr key={k}><th>{label}</th><td>{data.me[k]}</td><td>{f.stats[k]}</td></tr>)}</tbody></table>}
        <div className="flex gap-2 mt-2">
          {f.incoming && <button className="btn" onClick={() => act(`/friends/requests/${f.id}/accept`, undefined, 'POST')}>Accept</button>}
          <button className="underline" onClick={() => act(`/friends/${f.id}`, undefined, 'DELETE')}>{f.accepted ? 'Remove friend' : f.incoming ? 'Reject' : 'Cancel request'}</button>
        </div></div>)}
    </section>)
}
