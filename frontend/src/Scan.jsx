import { useState } from 'react'
import { api } from './api'
import { useToast } from './ui'

export default function Scan({ onSaved }) {
  const toast = useToast()
  const [found, setFound] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function read(e) {
    const file = e.target.files[0]; e.target.value = ''
    if (!file) return
    const body = new FormData(); body.append('file', file)
    setFound(null); setBusy(true); setMsg('Running Sarvam Document AI OCR + Sarvam 105B extraction…')
    try {
      setFound(await api('/nutrition/scan', body))
      setMsg('Extracted! Review values carefully before saving.')
    } catch (err) {
      setMsg(err.message)
      toast(err.message, 'err')
    }
    setBusy(false)
  }

  function save(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    api('/logs', { kind: 'food', name: f.name, amount: Number(f.amount) })
      .then(() => { setFound(null); setMsg('Saved to your food log!'); toast('Label saved to food log!'); onSaved?.() })
      .catch(err => setMsg(err.message))
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="!m-0">Nutrition Label Scanner</h2>
        <span className="badge violet">Document AI + 105B</span>
      </div>
      <label className="block rounded-2xl border-2 border-dashed border-white/15 hover:border-[#ffb547]/60 bg-white/[0.02] p-6 text-center cursor-pointer transition">
        <input className="sr-only" type="file" accept="image/jpeg,image/png,application/pdf" onChange={read} aria-label="Nutrition label" disabled={busy} />
        <div className="text-3xl mb-1">{busy ? '⏳' : '📸'}</div>
        <b className="block">{busy ? 'Analyzing label…' : 'Upload a JPG, PNG, or PDF nutrition label'}</b>
        <small className="text-mute">Max 4 MB · You review before anything is saved</small>
      </label>
      {msg && <p role="status" className="text-sm text-mute">{msg}</p>}
      {found && (
        <form className="grid sm:grid-cols-2 gap-3 rounded-2xl bg-white/5 border border-white/10 p-4" onSubmit={save}>
          <input className="field" name="name" required maxLength="60" defaultValue={found.name || ''} placeholder="Food name" />
          <input className="field" name="amount" type="number" min="1" max="5000" required defaultValue={found.calories || ''} placeholder="Calories (kcal)" />
          {found.serving && <p className="text-xs text-mute sm:col-span-2">Detected serving: {found.serving}</p>}
          <button className="btn sm:col-span-2">Confirm & Save to Food Log</button>
        </form>
      )}
    </section>
  )
}
