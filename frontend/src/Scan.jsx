import { useState } from 'react'
import { api } from './api'

export default function Scan({ onSaved }) {
  const [found, setFound] = useState(null), [msg, setMsg] = useState('')
  async function read(e) {
    const file = e.target.files[0]; e.target.value = ''
    if (!file) return
    const body = new FormData(); body.append('file', file)
    setFound(null); setMsg('Reading the label. This can take a minute…')
    try { setFound(await api('/nutrition/scan', body)); setMsg('Check the values before saving.') } catch (err) { setMsg(err.message) }
  }
  function save(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    api('/logs', { kind: 'food', name: f.name, amount: Number(f.amount) }).then(() => { setFound(null); setMsg('Saved'); onSaved() }).catch(err => setMsg(err.message))
  }
  return (
    <section className="space-y-3"><h2>Scan a food label</h2>
      <input className="field" type="file" accept="image/jpeg,image/png,application/pdf" onChange={read} aria-label="Nutrition label" />
      <p role="status">{msg}</p>
      {found && <form className="space-y-2" onSubmit={save}>
        <input className="field" name="name" required maxLength="60" defaultValue={found.name || ''} placeholder="Food" />
        <input className="field" name="amount" type="number" min="1" max="5000" required defaultValue={found.calories || ''} placeholder="Calories (kcal)" />
        {found.serving && <p>Per serving: {found.serving}</p>}<button className="btn">Save to food log</button></form>}
    </section>)
}
