import { useState } from 'react'
import Avatar from './Avatar'
import { api } from './api'
import { look, DEFAULT } from './look'
import { useToast } from './ui'

const OPTIONS = {
  top: ['Top Jersey', ['#ffb547', '#2f7bff', '#8b5cff', '#1f9d6b', '#d9465f', '#18181b']],
  bottom: ['Shorts', ['#33415c', '#18181b', '#6b4a2f', '#d9d4ce', '#7a2048']],
  skin: ['Skin Tone', ['#f4cfb0', '#e0ac86', '#c68660', '#9c6644', '#6b4226']],
  band: ['Headband', ['', '#ffffff', '#ffc44d', '#ff4d6d', '#2ce6a8']],
}

export default function Studio({ gender }) {
  const toast = useToast()
  const [style, setStyle] = useState({ top: look.top, bottom: look.bottom, skin: look.skin, band: look.band })
  const [msg, setMsg] = useState('')
  const change = next => { Object.assign(look, next); setStyle(next); setMsg('') }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="!m-0">Avatar Studio</h2>
        <span className="badge violet">Muscle mass scales up to 1,000 XP</span>
      </div>
      <div className="grid md:grid-cols-2 gap-6 items-center">
        <div className="stage h-[460px]"><Avatar key={JSON.stringify(style)} gender={gender} /></div>
        <div className="space-y-5">
          {Object.entries(OPTIONS).map(([key, [label, colors]]) => (
            <div key={key}>
              <p className="text-sm font-semibold text-ink-soft mb-2">{label}</p>
              <div className="flex gap-2.5 flex-wrap">
                {colors.map(c => (
                  <button key={c} className="swatch" style={{ background: c || 'rgba(255,255,255,0.06)' }}
                    aria-label={`${label} ${c || 'none'}`} aria-pressed={style[key] === c}
                    onClick={() => change({ ...style, [key]: c })}>
                    {c ? '' : '✕'}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-wrap gap-3 pt-2">
            <button className="btn" onClick={() => api('/avatar', style, 'PUT').then(() => { setMsg('Look saved!'); toast('Avatar saved!') }).catch(e => setMsg(e.message))}>Save Look</button>
            <button className="btn-ghost" onClick={() => change({ ...DEFAULT })}>Reset Default</button>
          </div>
          {msg && <p role="status" className="text-sm text-emerald">{msg}</p>}
        </div>
      </div>
    </section>
  )
}
