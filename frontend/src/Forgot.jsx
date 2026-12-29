import { useState } from 'react'
import { api } from './api'

export default function Forgot({ onBack }) {
  const [token] = useState(() => location.hash.startsWith('#reset=') ? location.hash.slice(7) : '')
  const [show, setShow] = useState(false)
  const [note, setNote] = useState(''), [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setNote('')
    const f = Object.fromEntries(new FormData(e.target))
    try {
      const out = await api(token ? '/auth/reset' : '/auth/forgot', token ? { token, password: f.password } : { email: f.email })
      setNote(out.message)
      if (token) { history.replaceState(null, '', location.pathname); setTimeout(onBack, 1500) }
    } catch (err) { setNote(err.message) }
    setBusy(false)
  }
  return (
    <main className="max-w-md mx-auto panel glow-card space-y-4 !p-7">
      <h2 className="!m-0 !text-2xl">{token ? 'Choose a new password' : 'Reset password'}</h2>
      <form onSubmit={submit} className="space-y-3">
        {token ? <input className="field" name="password" type={show ? 'text' : 'password'} required minLength="8" maxLength="72" placeholder="New password" />
          : <input className="field" name="email" type="email" required placeholder="you@example.com" />}
        {token && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} /> Show password</label>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : token ? 'Update password' : 'Send reset link'}</button>
      </form>
      {note && <p role="status" className="text-sm text-emerald">{note}</p>}
      <button className="text-sm text-gold underline cursor-pointer bg-transparent border-0" onClick={onBack}>← Back to log in</button>
    </main>
  )
}
