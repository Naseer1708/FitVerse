import { useRef, useState } from 'react'
import { api } from './api'

// Sarvam Dictate: fills the text box in the same form
export default function DictateButton() {
  const [on, setOn] = useState(false), [msg, setMsg] = useState(''), rec = useRef()
  async function toggle(e) {
    if (on) return rec.current.stop()
    const box = e.currentTarget.closest('form').querySelector('textarea,input[type="text"],input:not([type])')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const m = (rec.current = new MediaRecorder(stream)), parts = [], timer = setTimeout(() => m.state === 'recording' && m.stop(), 29000)
      m.ondataavailable = x => parts.push(x.data)
      m.onstop = async () => {
        clearTimeout(timer); stream.getTracks().forEach(t => t.stop()); setOn(false); setMsg('Writing…')
        const body = new FormData(); body.append('file', new Blob(parts, { type: m.mimeType }), 'speech')
        try { const { text } = await api('/chat/dictate', body); box.value = `${box.value} ${text}`.trim().slice(0, box.maxLength > 0 ? box.maxLength : undefined); setMsg('') } catch (x) { setMsg(x.message) }
      }
      m.start(); setOn(true); setMsg('')
    } catch (x) { setMsg(x.message) }
  }
  return <><button type="button" className="talk" aria-pressed={on} onClick={toggle}>{on ? 'Stop dictating' : 'Dictate'}</button>{msg && <p role="status">{msg}</p>}</>
}
