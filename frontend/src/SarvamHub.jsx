import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import { Counter } from './ui'

const LINKS = {
  saaras: '/coach',
  dictate: '/chat',
  bulbul: '/coach',
  llm: '/plan',
  mayura: '/chat',
  translate: '/chat',
  docai: '/food',
  prism: '/chat',
  voice_agents: '/coach',
}

export default function SarvamHub() {
  const [status, setStatus] = useState(null)
  const [err, setErr] = useState('')

  const load = () => api('/sarvam/status').then(setStatus).catch(e => setErr(e.message))
  useEffect(() => {
    load()
    const id = setInterval(load, 6000)
    return () => clearInterval(id)
  }, [])

  if (err) return <section><p role="alert" className="text-rose-300">{err}</p></section>
  if (!status) return <div className="space-y-4"><div className="skeleton h-32" /><div className="grid md:grid-cols-3 gap-4"><div className="skeleton h-40" /><div className="skeleton h-40" /><div className="skeleton h-40" /></div></div>

  const { telemetry } = status

  return (
    <div className="space-y-5">
      <section className="glow-card">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <span className={`badge ${status.configured ? 'emerald' : 'gold'} mb-2`}>
              <i className="live-dot" />
              {status.configured ? 'Live Sarvam API Key Active' : 'Offline Fallback Mode (Set SARVAM_API_KEY)'}
            </span>
            <h2 className="!m-0 !text-2xl">Sarvam AI Engine Telemetry</h2>
            <p className="text-sm text-mute mt-1">All Sarvam credentials stay securely on the FastAPI backend. Zero keys ever touch the browser.</p>
          </div>
          <button className="btn-ghost !py-2 !px-4 !text-xs" onClick={load}>↻ Refresh</button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="panel !p-4">
            <div className="num text-3xl font-bold text-gold"><Counter value={status.product_count} /></div>
            <div className="text-xs text-mute">Integrated Sarvam Products & APIs</div>
          </div>
          <div className="panel !p-4">
            <div className="num text-3xl font-bold text-emerald"><Counter value={status.total_languages} /></div>
            <div className="text-xs text-mute">Supported Indian Languages</div>
          </div>
          <div className="panel !p-4">
            <div className="num text-3xl font-bold text-violet"><Counter value={telemetry.total_calls || 0} /></div>
            <div className="text-xs text-mute">Live API Calls (Server Session)</div>
          </div>
          <div className="panel !p-4">
            <div className="num text-3xl font-bold text-cyan-300">{telemetry.last_ms ? `${telemetry.last_ms} ms` : 'Ready'}</div>
            <div className="text-xs text-mute">Last API Latency</div>
          </div>
        </div>
      </section>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {status.products.map((p, idx) => {
          const calls = telemetry.by_product?.[p.id] || 0
          return (
            <div key={p.id} className="panel tilt-card flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="badge gold">0{idx + 1} · {p.model}</span>
                <span className="badge emerald">{calls} calls</span>
              </div>
              <div>
                <h3 className="text-xl mb-1">{p.name}</h3>
                <p className="text-sm text-mute">{p.role}</p>
              </div>
              <div className="text-xs text-mute bg-black/30 rounded-xl px-3 py-2 border border-white/5 font-mono">
                {p.endpoint}
              </div>
              <div className="mt-auto pt-1">
                <Link to={LINKS[p.id] || '/'} className="btn-ghost !py-2 !px-4 !text-xs">Try Feature →</Link>
              </div>
            </div>
          )
        })}
      </div>

      <section className="space-y-3">
        <h2 className="!m-0">Multimodal Voice & Reasoning Pipeline</h2>
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold py-4">
          {['🎙️ User Voice (19 langs)', '→', 'Saaras v4 (STT)', '→', 'Sarvam 105B (Tools)', '→', 'Mayura / Translate', '→', 'Bulbul v4 Flash (TTS)', '→', '🔊 Instant Reply'].map((step, i) => (
            <span key={i} className={step === '→' ? 'text-gold text-base' : 'badge violet !normal-case !text-xs !py-2 !px-3.5'}>{step}</span>
          ))}
        </div>
      </section>
    </div>
  )
}
