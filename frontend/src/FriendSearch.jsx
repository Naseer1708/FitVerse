import { useEffect, useState } from 'react'
import { api } from './api'

export default function FriendSearch({ onAdd }) {
  const [q, setQ] = useState(''), [list, setList] = useState([]), [hover, setHover] = useState(null)
  useEffect(() => {
    setHover(null)
    if (q.trim().length < 2) return setList([])
    let live = true
    const t = setTimeout(() => api('/users/search?q=' + encodeURIComponent(q)).then(r => live && setList(r)).catch(() => {}), 300)
    return () => { live = false; clearTimeout(t) }
  }, [q])
  return (
    <div className="search"><form className="flex gap-2" onSubmit={e => { e.preventDefault(); onAdd(q.trim().toLowerCase()); setQ('') }}>
      <input className="field flex-1" value={q} onChange={e => setQ(e.target.value)} required placeholder="Search a username…" aria-label="Search username" /><button className="btn">Add</button></form>
      {list.length > 0 && <div className="results">{list.map(p => <button key={p.username} type="button" onMouseEnter={() => setHover(p)} onFocus={() => setHover(p)} onClick={() => { setQ(p.username); setHover(p) }}>{p.username}</button>)}</div>}
      {hover && <div className="hovercard" role="status"><b>{hover.username}</b><span>{hover.country}</span><span>{hover.score} score · {hover.streak} day streak</span>
        <button className="btn" onClick={() => { onAdd(hover.username); setQ('') }}>Send request</button></div>}
    </div>)
}
