import { useState } from 'react'
import Avatar from './Avatar'
import { api } from './api'
import { useI18n } from './i18n'
import { Waveform, playAudioBase64, speakBrowserFallback, useToast } from './ui'
import { IconStethoscope, IconVolume, IconDrop, IconNutrition, IconHeartPulse } from './Icons'

const PROMPTS = [
  'What should I eat for dinner after a squat workout?',
  'How much water do I still need today?',
  'Suggest a high-protein Indian vegetarian breakfast',
  'How can I recover faster and avoid soreness?',
]

export default function HealthZone({ gender }) {
  const { lang } = useI18n()
  const toast = useToast()
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [history, setHistory] = useState([])
  const [lastAudio, setLastAudio] = useState(null)

  async function ask(q) {
    if (!q.trim()) return
    setBusy(true)
    try {
      const out = await api('/health/ask', { question: q.trim(), language: lang, with_audio: true })
      setHistory(h => [...h, { q: q.trim(), ...out }])
      setLastAudio(out.audio)
      setQuestion('')
      setSpeaking(true)
      if (!playAudioBase64(out.audio)) speakBrowserFallback(out.reply, out.language || lang)
      setTimeout(() => setSpeaking(false), 4500)
    } catch (e) {
      toast(e.message, 'err')
    }
    setBusy(false)
  }

  return (
    <div className="grid lg:grid-cols-5 gap-5 items-start">
      {/* 3D Doctor Avatar Stage */}
      <section className="lg:col-span-2 glow-card space-y-3">
        <div className="flex items-center justify-between">
          <span className="badge emerald"><i className="live-dot" /><IconStethoscope size={13} /> Dr. Ananya</span>
          <Waveform active={speaking || busy} />
        </div>
        <div className="stage h-[390px]">
          <Avatar gender={gender === 'male' ? 'female' : 'female'} variant="doctor" speaking={speaking} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-mute">
          <span>General wellness & nutrition guidance</span>
          {lastAudio && (
            <button className="btn-ghost !py-1 !px-3 !text-xs" onClick={() => { setSpeaking(true); playAudioBase64(lastAudio); setTimeout(() => setSpeaking(false), 4000) }}>
              <IconVolume size={13} /> Replay
            </button>
          )}
        </div>
      </section>

      {/* Health Guidance Chat */}
      <section className="lg:col-span-3 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="!m-0 flex items-center gap-2"><IconHeartPulse size={20} className="text-emerald" /> Health Zone & Nutrition Guide</h2>
            <p className="text-xs text-mute m-0 mt-0.5">Personalized by Sarvam 105B using your live food intake, hydration, and workout data.</p>
          </div>
          <span className="badge violet">Bulbul Voice</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-2">
          {PROMPTS.map(p => (
            <button key={p} className="btn-ghost !justify-start !text-left !py-2.5 !px-3.5 !text-xs" onClick={() => ask(p)} disabled={busy}>
              {p}
            </button>
          ))}
        </div>

        <div className="chatbox !h-[38vh] rounded-2xl bg-black/25 border border-white/10">
          {!history.length && (
            <div className="text-center text-mute my-auto py-8 space-y-2 text-sm">
              <div className="flex justify-center gap-3 text-emerald"><IconNutrition size={26} /><IconDrop size={26} /></div>
              <p>Ask Dr. Ananya about healthy Indian meals, hydration targets, post-workout recovery, or daily nutrition balance.</p>
            </div>
          )}
          {history.map((m, i) => (
            <div key={i} className="space-y-2">
              <div className="bubble me ml-auto"><b>You</b><p>{m.q}</p></div>
              <div className="bubble">
                <div className="flex items-center gap-2">
                  <b className="!text-emerald-300">Dr. Ananya</b>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200">{m.source}</span>
                </div>
                <p>{m.reply}</p>
              </div>
            </div>
          ))}
          {busy && <div className="bubble"><span className="text-sm text-mute">Dr. Ananya is reviewing your logs…</span></div>}
        </div>

        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); ask(question) }}>
          <input className="field" value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask about healthy food intake, hydration, or sleep…" required />
          <button className="btn-emerald" disabled={busy}>Ask Doctor</button>
        </form>
        <p className="text-[11px] text-mute m-0">Wellness information only — not a substitute for professional medical diagnosis or treatment.</p>
      </section>
    </div>
  )
}
