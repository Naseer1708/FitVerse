import DictateButton from './DictateButton'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Avatar from './Avatar'
import { api } from './api'
import { look } from './look'

export function FeedbackButton() {
  const [open, setOpen] = useState(false), [msg, setMsg] = useState('')
  useEffect(() => {
    if (!open) return
    const away = e => { if (!e.target.closest?.('.fb')) setOpen(false) }
    const close = () => setOpen(false)
    document.addEventListener('pointerdown', away); addEventListener('hashchange', close)
    return () => { document.removeEventListener('pointerdown', away); removeEventListener('hashchange', close) }
  }, [open])
  const send = e => {
    e.preventDefault()
    api('/feedback', Object.fromEntries(new FormData(e.target))).then(() => { setMsg('Thank you! The admin got it.'); e.target.reset() }).catch(x => setMsg(x.message))
  }
  return createPortal(<div className="fb">{open && <form className="panel" onSubmit={send}><textarea className="field" name="text" required minLength="3" maxLength="500" rows="4" placeholder="What should we improve?" /><DictateButton /><button className="btn">Send</button><p role="status">{msg}</p></form>}
    <button className="btn" onClick={() => { setOpen(!open); setMsg('') }}>{open ? 'Close' : 'Feedback'}</button></div>, document.body)
}
export function FeedbackList() {
  const [list, setList] = useState([])
  useEffect(() => { api('/admin/feedback').then(setList).catch(() => {}) }, [])
  return <section><h2>User feedback ({list.length})</h2>{list.map(f => <p key={f.id}><b>{f.username}</b>: {f.text}</p>)}</section>
}
const PICKS = { gender: ['male', 'female'], face: ['calm', 'happy', 'wow', 'grin', 'smirk', 'wink', 'sleepy'], extra: ['none', 'glasses', 'shades', 'cap', 'headphones'] }
export function Looks({ user }) {
  const [v, setV] = useState({ gender: user.gender, face: look.face || 'calm', extra: look.extra || 'none' }), [msg, setMsg] = useState('')
  const pick = (k, x) => { const next = { ...v, [k]: x }; Object.assign(look, next); setV(next) }
  return (
    <section className="grid md:grid-cols-2 gap-4"><div className="stage h-80"><Avatar key={JSON.stringify(v)} gender={v.gender} /></div>
      <div className="space-y-3"><h2>Face, accessories and gender</h2>{Object.entries(PICKS).map(([k, list]) => <div key={k} className="chips">{list.map(x => <button key={x} aria-pressed={v[k] === x} onClick={() => pick(k, x)}>{x}</button>)}</div>)}
        <button className="btn" onClick={() => api('/looks', v, 'PUT').then(() => location.reload()).catch(e => setMsg(e.message))}>Save</button><p role="status">{msg}</p></div></section>)
}
