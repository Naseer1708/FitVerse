import { useState } from 'react'
import { api } from './api'

export default function Forgot({ onBack }) {
  const initialToken = location.hash.startsWith('#reset=') ? location.hash.slice(7) : ''
  const [token] = useState(initialToken)
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault(); setBusy(true); setNote('')
    const f = Object.fromEntries(new FormData(e.target))
    try {
      const out = await api(token ? '/auth/reset' : '/auth/forgot', token ? { token, password: f.password } : { email })
      setNote(out.message)
      if (token) {
        history.replaceState(null, '', location.pathname)
        setTimeout(onBack, 1500)
      }
    } catch (err) {
      setNote(err.message)
    }
    setBusy(false)
  }

  return (
    <main className="max-w-md mx-auto panel glow-card space-y-4 !p-7">
      <h2 className="!m-0 !text-2xl">{token ? 'Choose a new password' : 'Reset password'}</h2>
      <p className="text-sm text-mute">{token ? 'Enter your new password below.' : 'We will email you a secure one-time reset link valid for 30 minutes.'}</p>
      <form onSubmit={submit} className="space-y-3">
        {!token ? (
          <input className="field" type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        ) : (
          <input className="field" name="password" type="password" required minLength="8" maxLength="72" placeholder="New password (8+ characters)" />
        )}
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : token ? 'Update password' : 'Send reset link'}</button>
      </form>
      {note && <p role="status" className="text-sm text-emerald">{note}</p>}
      <button className="text-sm text-gold underline cursor-pointer bg-transparent border-0" onClick={onBack}>← Back to log in</button>
    </main>
  )
}
