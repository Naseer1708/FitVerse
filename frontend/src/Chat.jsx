import { useEffect, useRef, useState } from 'react'
import { api } from './api'

const LANGS = [['en-IN', 'English'], ['hi-IN', 'हिन्दी'], ['te-IN', 'తెలుగు'], ['ta-IN', 'தமிழ்'], ['kn-IN', 'ಕನ್ನಡ'], ['ml-IN', 'മലയാളം'], ['bn-IN', 'বাংলা'], ['mr-IN', 'मराठी'], ['gu-IN', 'ગુજરાતી'], ['pa-IN', 'ਪੰਜਾਬੀ'], ['od-IN', 'ଓଡ଼ିଆ']]

export default function Chat() {
  const [list, setList] = useState([]), [lang, setLang] = useState('en-IN'), [done, setDone] = useState({}), [error, setError] = useState('')
  const box = useRef(), fail = e => setError(e.message)
  const load = () => api('/chat').then(setList).catch(fail)
  useEffect(() => { load(); const t = setInterval(load, 4000); return () => clearInterval(t) }, [])
  useEffect(() => { box.current.scrollTop = box.current.scrollHeight }, [list.at(-1)?.id])
  function send(e) {
    e.preventDefault()
    const form = e.target; setError('')
    api('/chat', { text: form.text.value }).then(() => { form.reset(); load() }).catch(fail)
  }
  return (
    <section className="space-y-3 max-w-2xl mx-auto"><h2>Global chat</h2>
      <div className="chips">{LANGS.map(([k, n]) => <button key={k} aria-pressed={lang === k} onClick={() => { setLang(k); setDone({}) }}>{n}</button>)}</div>
      <div ref={box} className="chatbox">{list.map(m => <div key={m.id} className={`bubble ${m.me ? 'me' : ''}`}><b>{m.username}</b><p>{done[m.id] || m.text}</p>
        {!m.me && <span><button onClick={() => api(`/chat/${m.id}/translate`, { language: lang }).then(r => setDone(d => ({ ...d, [m.id]: r.text }))).catch(fail)}>Translate</button>
          <button onClick={() => api(`/chat/${m.id}/report`, {}).then(() => setError('Reported. Thank you.')).catch(fail)}>Report</button></span>}</div>)}</div>
      <p role="status">{error}</p>
      <form className="flex gap-2" onSubmit={send}><input className="field" name="text" required maxLength="300" placeholder="Say something to everyone" aria-label="Message" /><button className="btn">Send</button></form>
    </section>)
}
