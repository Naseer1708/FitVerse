import { useEffect, useState } from 'react'
import { api } from './api'
import { useToast } from './ui'

const rows = { score: 'Score (XP)', streak: 'Day streak', squat: 'Squats', pushup: 'Push-ups', curl: 'Curls' }

export default function Friends({ tick }) {
  const toast = useToast()
  const [data, setData] = useState(null), [msg, setMsg] = useState('')
  const load = () => api('/friends').then(setData).catch(e => setMsg(e.message))
  useEffect(() => { load() }, [tick])
  const act = (path, body, method, okMsg) => api(path, body, method)
    .then(() => { setMsg(''); if (okMsg) toast(okMsg); load() })
    .catch(e => setMsg(e.message))

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="!m-0">Friends & Head-to-Head</h2>
        {data && <span className="badge gold">🔥 {data.me.streak} day streak · {data.me.score} XP</span>}
      </div>
      <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); act('/friends/requests', Object.fromEntries(new FormData(e.target)), 'POST', 'Friend request sent!'); e.target.reset() }}>
        <input className="field flex-1 min-w-[200px]" name="username" required placeholder="Enter friend's username…" />
        <button className="btn">Send request</button>
      </form>
      {msg && <p role="alert" className="text-rose-300 text-sm">{msg}</p>}
      {data && !data.friends.length && <p className="text-mute text-sm py-4">No friends yet. Add an athlete by username to compare stats and invite them to your 3D gym!</p>}
      <div className="grid md:grid-cols-2 gap-4">
        {data?.friends.map(f => (
          <div key={f.id} className="panel space-y-3">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-lg">{f.username}</strong>
              <span className={`badge ${f.accepted ? 'emerald' : 'gold'}`}>
                {f.accepted ? 'Friends' : f.incoming ? 'Incoming invite' : 'Pending'}
              </span>
            </div>
            {f.stats && (
              <table>
                <thead><tr><th>Metric</th><th>You</th><th>{f.username}</th></tr></thead>
                <tbody>
                  {Object.entries(rows).map(([k, label]) => (
                    <tr key={k}>
                      <td className="text-mute">{label}</td>
                      <td className={data.me[k] >= f.stats[k] ? 'text-emerald font-bold' : ''}>{data.me[k]}</td>
                      <td className={f.stats[k] > data.me[k] ? 'text-gold font-bold' : ''}>{f.stats[k]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="flex gap-2">
              {f.incoming && <button className="btn !py-2 !px-4 !text-xs" onClick={() => act(`/friends/requests/${f.id}/accept`, undefined, 'POST', `You and ${f.username} are now friends!`)}>Accept</button>}
              <button className="btn-ghost !py-2 !px-4 !text-xs" onClick={() => act(`/friends/${f.id}`, undefined, 'DELETE', 'Updated')}>
                {f.accepted ? 'Remove' : f.incoming ? 'Reject' : 'Cancel'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
