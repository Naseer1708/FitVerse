import { useState } from 'react'
import { api } from './api'

export default function Forgot({ onBack }) {
  const [email, setEmail] = useState(''), [sent, setSent] = useState(false), [note, setNote] = useState(''), [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true)
    const f = Object.fromEntries(new FormData(e.target))
    try {
      const out = await api(sent ? '/auth/reset' : '/auth/forgot', sent ? { ...f, email } : { email })
      setNote(out.message); if (sent) setTimeout(onBack, 1500); else setSent(true)
    } catch (err) { setNote(err.message) }
    setBusy(false)
  }
  return (
    <main className="max-w-md mx-auto my-10 panel space-y-4"><h2>Reset password</h2>
      <form onSubmit={submit} className="space-y-3">
        <input className="field" type="email" required placeholder="Email" value={email} disabled={sent} onChange={e => setEmail(e.target.value)} />
        {sent && <><input className="field" name="code" required inputMode="numeric" pattern="\d{6}" placeholder="6-digit code from your email" />
          <input className="field" name="password" type="password" required minLength="8" placeholder="New password" /></>}
        <button className="btn w-full" disabled={busy}>{sent ? 'Change password' : 'Email me a code'}</button></form>
      <p role="status">{note}</p><button className="underline" onClick={onBack}>Back to log in</button></main>)
}
