import { useEffect, useState } from 'react'
import Avatar from './Avatar'
import { api } from './api'
import { look, DEFAULT } from './look'
import { playAudioBase64, speakBrowserFallback, useToast } from './ui'
import { IconVolume, IconCheck, IconMic, IconSpark } from './Icons'

const OPTIONS = {
  top: ['Top Jersey', ['#ffb547', '#2f7bff', '#8b5cff', '#10b981', '#f43f5e', '#18181b']],
  bottom: ['Athletic Shorts', ['#33415c', '#18181b', '#6b4a2f', '#cbd5e1', '#7a2048']],
  skin: ['Skin Tone', ['#f4cfb0', '#e0ac86', '#c68660', '#9c6644', '#6b4226']],
  band: ['Headband & Wrist Trim', ['', '#ffffff', '#ffb547', '#ff4d6d', '#2ce6a8']],
}

export default function Studio({ gender }) {
  const toast = useToast()
  const [style, setStyle] = useState({ top: look.top, bottom: look.bottom, skin: look.skin, band: look.band })
  const [msg, setMsg] = useState('')
  const [personas, setPersonas] = useState([])
  const [voice, setVoice] = useState({ speaker: 'ishita_enhi_companion', pace: '1.0', label: 'Coach Ishita (Default)', custom_note: '' })
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    api('/voice/studio').then(res => {
      setVoice(res.current)
      setPersonas(res.personas || [])
    }).catch(() => {})
  }, [])

  const change = next => { Object.assign(look, next); setStyle(next); setMsg('') }

  async function saveVoice() {
    try {
      await api('/voice/studio', voice, 'PUT')
      toast('Coach voice saved!')
    } catch (e) {
      toast(e.message, 'err')
    }
  }

  async function previewVoice() {
    const sample = voice.custom_note?.trim() || `Hello athlete! I am ${voice.label}. Let's crush today's reps together!`
    setSpeaking(true)
    try {
      const r = await api('/voice/cue', { text: sample, language: 'en-IN' })
      if (!playAudioBase64(r.audio)) speakBrowserFallback(sample, 'en-IN')
    } catch {
      speakBrowserFallback(sample, 'en-IN')
    }
    setTimeout(() => setSpeaking(false), 3800)
  }

  return (
    <div className="space-y-5">
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="!m-0">Avatar Studio (Stylized 3D Rig)</h2>
          <span className="badge violet">Muscles grow dynamically up to 1,000 XP</span>
        </div>
        <div className="grid md:grid-cols-2 gap-6 items-center">
          <div className="stage h-[440px]">
            <Avatar key={JSON.stringify(style)} gender={gender} speaking={speaking} />
          </div>
          <div className="space-y-5">
            {Object.entries(OPTIONS).map(([key, [label, colors]]) => (
              <div key={key}>
                <p className="text-sm font-semibold text-ink-soft mb-2">{label}</p>
                <div className="flex gap-2.5 flex-wrap">
                  {colors.map(c => (
                    <button
                      key={c}
                      className="swatch"
                      style={{ background: c || 'rgba(255,255,255,0.08)' }}
                      aria-label={`${label} ${c || 'none'}`}
                      aria-pressed={style[key] === c}
                      onClick={() => change({ ...style, [key]: c })}
                    >
                      {c ? '' : '×'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-3 pt-2">
              <button className="btn" onClick={() => api('/avatar', style, 'PUT').then(() => { setMsg('Look saved!'); toast('Avatar saved!') }).catch(e => setMsg(e.message))}>
                <IconCheck size={16} /> Save Look
              </button>
              <button className="btn-ghost" onClick={() => change({ ...DEFAULT })}>Reset Default</button>
            </div>
            {msg && <p role="status" className="text-sm text-emerald">{msg}</p>}
          </div>
        </div>
      </section>

      {/* Coach voice preferences use Sarvam Bulbul text-to-speech. */}
      <section className="glow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="badge violet mb-1"><IconMic size={12} /> Coach Voice Studio · Bulbul TTS</span>
            <h2 className="!m-0">Customize Your AI Coach & Avatar Voice</h2>
          </div>
          <button className="btn-ai !py-2 !px-4 !text-xs" onClick={previewVoice}>
            <IconVolume size={15} /> Preview Voice
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {personas.map(p => (
            <button
              key={p.id}
              type="button"
              onClick={() => setVoice(v => ({ ...v, speaker: p.id, label: p.name }))}
              className={`panel !p-3.5 text-left cursor-pointer ${voice.speaker === p.id ? '!border-[#ffb547] glow-card' : ''}`}
            >
              <div className="flex items-center justify-between">
                <b className="text-sm">{p.name}</b>
                {voice.speaker === p.id && <span className="badge gold !text-[10px]">Active</span>}
              </div>
              <small className="text-xs text-mute block mt-1">{p.style}</small>
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="text-sm">
            <span className="block mb-1 text-mute font-medium">Speaking Pace</span>
            <select className="field" value={voice.pace} onChange={e => setVoice(v => ({ ...v, pace: e.target.value }))}>
              <option value="0.8">0.8x · Relaxed</option>
              <option value="0.9">0.9x · Calm</option>
              <option value="1.0">1.0x · Natural</option>
              <option value="1.1">1.1x · Energetic</option>
              <option value="1.2">1.2x · Hype Mode</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="block mb-1 text-mute font-medium">Custom Intro / Voice Note Prompt</span>
            <input className="field" value={voice.custom_note} onChange={e => setVoice(v => ({ ...v, custom_note: e.target.value }))} placeholder="Let's break our record today!" maxLength={240} />
          </label>
        </div>
        <button className="btn" onClick={saveVoice}><IconSpark size={16} /> Save Voice Persona</button>
      </section>
    </div>
  )
}
