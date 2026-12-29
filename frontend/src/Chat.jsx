import { useEffect, useRef, useState } from 'react'
import { api } from './api'
import { useI18n } from './i18n'
import { useToast } from './ui'
import { IconGlobe, IconMic, IconStop, IconSend, IconShield, IconFlag } from './Icons'

const LANGS = [
  ['en-IN', 'English'], ['hi-IN', 'हिन्दी'], ['te-IN', 'తెలుగు'], ['ta-IN', 'தமிழ்'], ['kn-IN', 'ಕನ್ನಡ'],
  ['ml-IN', 'മലയാളം'], ['bn-IN', 'বাংলা'], ['mr-IN', 'मराठी'], ['gu-IN', 'ગુજરાતી'], ['pa-IN', 'ਪੰਜਾਬੀ'],
  ['od-IN', 'ଓଡ଼ିଆ'], ['as-IN', 'অসমীয়া'], ['ur-IN', 'اردو'], ['ne-IN', 'नेपाली'], ['kok-IN', 'कोंकणी'],
  ['mai-IN', 'मैथिली'], ['sd-IN', 'سنڌي'], ['sa-IN', 'संस्कृतम्'], ['doi-IN', 'डोगरी'],
]

export default function Chat() {
  const { lang: uiLang } = useI18n()
  const toast = useToast()
  const [list, setList] = useState([])
  const [lang, setLang] = useState(uiLang || 'en-IN')
  const [done, setDone] = useState({})
  const [error, setError] = useState('')
  const [busyAll, setBusyAll] = useState(false)
  const [draft, setDraft] = useState('')
  const [rec, setRec] = useState(false)
  const recorder = useRef()
  const box = useRef()
  const fail = e => setError(e.message)
  const load = () => api('/chat').then(setList).catch(fail)

  useEffect(() => { load(); const t = setInterval(load, 4000); return () => clearInterval(t) }, [])
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [list.at(-1)?.id])

  function send(e) {
    e.preventDefault()
    if (!draft.trim()) return
    setError('')
    api('/chat', { text: draft.trim() }).then(() => { setDraft(''); load() }).catch(fail)
  }

  async function dictate() {
    if (rec) return recorder.current?.stop()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const m = recorder.current = new MediaRecorder(stream), parts = []
      m.ondataavailable = e => parts.push(e.data)
      m.onstop = async () => {
        clearTimeout(timer); setRec(false)
        stream.getTracks().forEach(tr => tr.stop())
        const body = new FormData()
        body.append('file', new Blob(parts, { type: m.mimeType }), 'speech.webm')
        api('/chat/dictate', body)
          .then(r => { if (r.text) setDraft(d => (d ? d + ' ' : '') + r.text); toast('Dictated with Saaras v4!') })
          .catch(fail)
      }
      const timer = setTimeout(() => m.state === 'recording' && m.stop(), 15000)
      m.start(); setRec(true)
    } catch (e) { fail(e) }
  }

  async function translateAll() {
    const targets = list.filter(m => !m.me && !done[m.id]).slice(-6)
    if (!targets.length) return
    setBusyAll(true); setError('')
    await Promise.allSettled(targets.map(m =>
      api(`/chat/${m.id}/translate`, { language: lang })
        .then(r => setDone(d => ({ ...d, [m.id]: r })))
    ))
    setBusyAll(false)
  }

  return (
    <section className="space-y-4 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="!m-0">Global Chat</h2>
          <span className="badge emerald"><IconShield size={13} /> Sarvam Prism Safe</span>
        </div>
        <button className="btn-ai !py-1.5 !px-3.5 !text-xs" disabled={busyAll} onClick={translateAll}>
          <IconGlobe size={14} /> {busyAll ? 'Translating…' : 'Translate recent'}
        </button>
      </div>

      <div className="chips">
        {LANGS.map(([k, n]) => (
          <button key={k} aria-pressed={lang === k} onClick={() => { setLang(k); setDone({}) }}>{n}</button>
        ))}
      </div>

      <div ref={box} className="chatbox rounded-2xl bg-black/25 border border-white/10">
        {!list.length && <p className="text-center text-mute text-sm my-auto py-8">No messages yet. Say hello or dictate with Saaras v4!</p>}
        {list.map(m => (
          <div key={m.id} className={`bubble ${m.me ? 'me' : ''}`}>
            <div className="flex items-center gap-2">
              <b>{m.username}</b>
              {done[m.id]?.model && <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-200">{done[m.id].model}</span>}
            </div>
            <p>{done[m.id]?.text || done[m.id] || m.text}</p>
            {!m.me && (
              <span className="flex items-center gap-2">
                <button onClick={() => api(`/chat/${m.id}/translate`, { language: lang }).then(r => setDone(d => ({ ...d, [m.id]: r }))).catch(fail)}>
                  <IconGlobe size={12} /> Translate
                </button>
                <button onClick={() => api(`/chat/${m.id}/report`, {}).then(() => setError('Reported. Thank you.')).catch(fail)}>
                  <IconFlag size={12} /> Report
                </button>
              </span>
            )}
          </div>
        ))}
      </div>

      {error && <p role="status" className="text-sm text-gold">{error}</p>}
      <form className="flex gap-2" onSubmit={send}>
        <button type="button" className={rec ? 'btn-emerald !px-4' : 'btn-ai !px-4'} onClick={dictate} title="Dictate message with Saaras v4 STT" aria-label="Dictate message">
          {rec ? <IconStop size={17} /> : <IconMic size={17} />}
        </button>
        <input className="field flex-1" value={draft} onChange={e => setDraft(e.target.value)} required maxLength="300" placeholder="Type or dictate with Saaras v4…" aria-label="Message" />
        <button className="btn"><IconSend size={16} /> Send</button>
      </form>
    </section>
  )
}
