import { useEffect, useRef, useState } from 'react'
import { api } from './api'
import { useI18n } from './i18n'

const LANGS = [
  ['en-IN', 'English'], ['hi-IN', 'हिन्दी'], ['te-IN', 'తెలుగు'], ['ta-IN', 'தமிழ்'], ['kn-IN', 'ಕನ್ನಡ'],
  ['ml-IN', 'മലയാളം'], ['bn-IN', 'বাংলা'], ['mr-IN', 'मराठी'], ['gu-IN', 'ગુજરાતી'], ['pa-IN', 'ਪੰਜਾਬੀ'],
  ['od-IN', 'ଓଡ଼ିଆ'], ['as-IN', 'অসমীয়া'], ['ur-IN', 'اردو'], ['ne-IN', 'नेपाली'], ['kok-IN', 'कोंकणी'],
  ['mai-IN', 'मैथिली'], ['sd-IN', 'سنڌي'], ['sa-IN', 'संस्कृतम्'], ['doi-IN', 'डोगरी'],
]

export default function Chat() {
  const { lang: uiLang } = useI18n()
  const [list, setList] = useState([])
  const [lang, setLang] = useState(uiLang || 'en-IN')
  const [done, setDone] = useState({})
  const [error, setError] = useState('')
  const [busyAll, setBusyAll] = useState(false)
  const box = useRef()
  const fail = e => setError(e.message)
  const load = () => api('/chat').then(setList).catch(fail)

  useEffect(() => { load(); const t = setInterval(load, 4000); return () => clearInterval(t) }, [])
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [list.at(-1)?.id])

  function send(e) {
    e.preventDefault()
    const form = e.target; setError('')
    api('/chat', { text: form.text.value }).then(() => { form.reset(); load() }).catch(fail)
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
          <span className="badge emerald"><i className="live-dot" />Sarvam Prism Safe</span>
        </div>
        <button className="btn-ai !py-1.5 !px-3.5 !text-xs" disabled={busyAll} onClick={translateAll}>
          {busyAll ? 'Translating…' : '🌐 Translate recent'}
        </button>
      </div>

      <div className="chips">
        {LANGS.map(([k, n]) => (
          <button key={k} aria-pressed={lang === k} onClick={() => { setLang(k); setDone({}) }}>{n}</button>
        ))}
      </div>

      <div ref={box} className="chatbox rounded-2xl bg-black/25 border border-white/10">
        {!list.length && <p className="text-center text-mute text-sm my-auto py-8">No messages yet. Say hello in any Indian language!</p>}
        {list.map(m => (
          <div key={m.id} className={`bubble ${m.me ? 'me' : ''}`}>
            <div className="flex items-center gap-2">
              <b>{m.username}</b>
              {done[m.id]?.model && <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-200">{done[m.id].model}</span>}
            </div>
            <p>{done[m.id]?.text || done[m.id] || m.text}</p>
            {!m.me && (
              <span>
                <button onClick={() => api(`/chat/${m.id}/translate`, { language: lang }).then(r => setDone(d => ({ ...d, [m.id]: r }))).catch(fail)}>Translate</button>
                <button onClick={() => api(`/chat/${m.id}/report`, {}).then(() => setError('Reported. Thank you.')).catch(fail)}>Report</button>
              </span>
            )}
          </div>
        ))}
      </div>

      {error && <p role="status" className="text-sm text-gold">{error}</p>}
      <form className="flex gap-2" onSubmit={send}>
        <input className="field" name="text" required maxLength="300" placeholder="Say something to athletes across India…" aria-label="Message" />
        <button className="btn">Send</button>
      </form>
    </section>
  )
}
