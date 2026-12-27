import { useState } from 'react'
import { api } from './api'

export default function Forgot({ onBack }) {
  const [email, setEmail] = useState(''), [sent, setSent] = useState(false), [note, setNote] = useState(''), [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setNote('')
    const f = Object.fromEntries(new FormData(e.target))
    try {
      const out = await api(sent ? '/auth/reset' : '/auth/forgot', sent ? { ...f, email } : { email })
      setNote(out.message); if (sent) setTimeout(onBack, 1500); else setSent(true)
    } catch (err) { setNote(err.message) }
    setBusy(false)
  }
  return (
    <main className="max-w-md mx-auto panel glow-card space-y-4 !p-7">
      <h2 className="!m-0 !text-2xl">Reset password</h2>
      <form onSubmit={submit} className="space-y-3">
        <input className="field" type="email" required placeholder="you@example.com" value={email} disabled={sent} onChange={e => setEmail(e.target.value)} />
        {sent && <><input className="field" name="code" required inputMode="numeric" pattern="[0-9]{6}" placeholder="6-digit OTP" />
          <input className="field" name="password" type="password" required minLength="8" maxLength="72" placeholder="New password" /></>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : sent ? 'Change password' : 'Email me an OTP'}</button>
      </form>
      {note && <p role="status" className="text-sm text-emerald">{note}</p>}
      <button className="text-sm text-gold underline cursor-pointer bg-transparent border-0" onClick={onBack}>← Back to log in</button>
    </main>
  )
}
