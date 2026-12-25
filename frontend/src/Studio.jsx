import { useState } from 'react'
import Avatar from './Avatar'
import { api } from './api'
import { look, DEFAULT } from './look'

const OPTIONS = { top: ['Top', ['#c06b35', '#2f7bff', '#8b5cff', '#1f9d6b', '#d9465f', '#222222']], bottom: ['Shorts', ['#33415c', '#222222', '#6b4a2f', '#d9d4ce', '#7a2048']],
  skin: ['Skin', ['#f4cfb0', '#e0ac86', '#c68660', '#9c6644', '#6b4226']], band: ['Headband', ['', '#ffffff', '#ffc44d', '#ff4d6d', '#2ee6c5']] }

export default function Studio({ gender }) {
  const [style, setStyle] = useState({ top: look.top, bottom: look.bottom, skin: look.skin, band: look.band }), [msg, setMsg] = useState('')
  const change = next => { Object.assign(look, next); setStyle(next); setMsg('') }
  return (
    <section><h2>Avatar studio</h2><div className="grid md:grid-cols-2 gap-4">
      <div className="stage h-[460px]"><Avatar key={JSON.stringify(style)} gender={gender} /></div>
      <div className="space-y-3">{Object.entries(OPTIONS).map(([key, [label, colors]]) => <div key={key}><p>{label}</p><div className="flex gap-2 flex-wrap">
        {colors.map(c => <button key={c} className="swatch" style={{ background: c || 'transparent' }} aria-label={`${label} ${c || 'none'}`} aria-pressed={style[key] === c} onClick={() => change({ ...style, [key]: c })}>{c ? '' : '✕'}</button>)}</div></div>)}
        <div className="flex gap-3"><button className="btn" onClick={() => api('/avatar', style, 'PUT').then(() => setMsg('Saved')).catch(e => setMsg(e.message))}>Save look</button>
          <button className="underline" onClick={() => change({ ...DEFAULT })}>Reset</button></div>
        <p role="status">{msg}</p><p>Muscles grow with your score.</p></div></div></section>)
}
