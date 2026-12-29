import { useEffect, useRef, useState } from 'react'
import { api } from './api'

const PAGES = { home: '/', dashboard: '/', workout: '/workout', squad: '/rivalry', lobby: '/rivalry', run: '/run', coach: '/coach', chat: '/chat', contest: '/events', clash: '/events/weekly',
  friend: '/friends', nutrition: '/food', food: '/food', studio: '/studio', avatar: '/studio', rank: '/board', leaderboard: '/board', health: '/health' }
const HELP = 'Say open, then a page name. Say click, then a button name. You can also say read screen, what can I click, type, scroll down, go back, log out, or voice mode off. Anything else goes to your coach.'
const DIGITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

// "Arjun underscore one two at gmail dot com" -> arjun_12@gmail.com
export function spelled(heard) {
  let capital = false, out = ''
  for (const w of heard.trim().replace(/[.!?]$/, '').split(/[\s,-]+/)) {
    const low = w.toLowerCase()
    if (low === 'capital') { capital = true; continue }
    const piece = { at: '@', dot: '.', underscore: '_', dash: '-', hash: '#', star: '*' }[low] ?? (DIGITS.includes(low) ? String(DIGITS.indexOf(low)) : low)
    out += capital ? piece.charAt(0).toUpperCase() + piece.slice(1) : piece
    capital = false
  }
  return out
}
const label = e => (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ')
const clickable = () => [...document.querySelectorAll('button,a[href]')].filter(e => e.offsetParent !== null && !e.closest('.voice') && label(e))

export default function VoiceAgent() {
  const [on, setOn] = useState(() => sessionStorage.getItem('voice') === '1'), [status, setStatus] = useState('')
  const live = useRef(false), player = useRef(new Audio())

  async function say(text) {
    if (!live.current) return
    setStatus(text)
    try { await play((await api('/agent/say', { text: text.slice(0, 600) })).audio) }
    catch { await new Promise(done => { const u = new SpeechSynthesisUtterance(text); u.onend = u.onerror = done; speechSynthesis.speak(u) }) }
  }
  const play = audio => new Promise(done => { const p = player.current; p.src = 'data:audio/wav;base64,' + audio; p.onended = p.onerror = done; p.play().catch(done) })

  // records one sentence: stops after a pause
  async function listen(exact) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const ctx = new AudioContext(), meter = ctx.createAnalyser(), data = new Uint8Array(meter.fftSize)
    ctx.createMediaStreamSource(stream).connect(meter)
    const rec = new MediaRecorder(stream), parts = []
    rec.ondataavailable = e => parts.push(e.data)
    const stopped = new Promise(r => (rec.onstop = r))
    let spoke = false, quiet = Date.now()
    const begun = Date.now()
    rec.start(); setStatus('Listening…')
    const watch = setInterval(() => {
      meter.getByteTimeDomainData(data)
      if (data.some(v => Math.abs(v - 128) > 12)) { spoke = true; quiet = Date.now() }
      if (!live.current || (spoke && Date.now() - quiet > 1600) || Date.now() - begun > (spoke ? 15000 : 8000)) { clearInterval(watch); rec.stop() }
    }, 100)
    await stopped
    stream.getTracks().forEach(t => t.stop()); ctx.close()
    if (!spoke || !live.current) return ''
    const body = new FormData(); body.append('file', new Blob(parts, { type: rec.mimeType }), 'a')
    return (await api(`/agent/listen?exact=${!!exact}`, body)).text.trim()
  }
  async function ask(question, exact) {
    await say(question)
    while (live.current) {
      const heard = await listen(exact)
      if (/voice mode (off|of)/i.test(heard)) { setOn(false); live.current = false }
      if (heard) return heard
      if (live.current) await say(question)
    }
    return ''
  }
  async function login() {
    const who = spelled(await ask('Please say your username. For an email, say it with at and dot.', true))
    if (!live.current) return
    if (!/^(yes|yeah|correct|yep)/i.test(await ask(`I heard ${who.split('').join(' ')}. Is that correct? Say yes or no.`))) return
    const how = await ask('For your password, say speak, or say type to use the keyboard. Speaking it can be heard by people near you.')
    let password = ''
    if (/speak/i.test(how)) password = spelled(await ask('Spell your password one character at a time. Say capital before a capital letter.', true))
    const form = document.querySelector('input[type="password"],input[name="password"]')?.form
    if (!form) return say('I cannot find the login form. Say click log in.')
    const set = (el, value) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })) }
    set(form.querySelector('[name="email"]'), who)
    const box = form.querySelector('[name="password"]')
    if (!password) { box.focus(); await say('Type your password and press Enter.') }
    else { set(box, password); form.requestSubmit() }
    for (let i = 0; i < 90 && live.current && !sessionStorage.getItem('token'); i++) await new Promise(r => setTimeout(r, 1000))
    if (sessionStorage.getItem('token')) await say('You are logged in. ' + HELP)
    else await say('Login did not work. Let us try again.')
  }
  async function command(heard) {
    const text = heard.toLowerCase().replace(/[.!?,]/g, '').trim()
    if (/voice mode (off|of)/.test(text)) { await say('Voice mode off.'); return setOn(false) }
    if (/^help|what can i say/.test(text)) return say(HELP)
    if (/read (the )?(screen|page)/.test(text)) return say((document.querySelector('main')?.innerText || 'Nothing to read').replace(/\s+/g, ' '))
    if (/what can i (click|press)/.test(text)) return say(clickable().slice(0, 15).map(label).join(', '))
    if (/^go back/.test(text)) { history.back(); return say('Going back') }
    if (/^scroll (down|up)/.test(text)) return window.scrollBy({ top: innerHeight * (text.includes('up') ? -.8 : .8), behavior: 'smooth' })
    if (/log ?out/.test(text)) { clickable().find(e => /log ?out/i.test(label(e)))?.click(); return say('Logged out') }
    const page = /^(open|go to|show)\b/.test(text) && Object.keys(PAGES).find(k => text.includes(k))
    if (page) { location.hash = PAGES[page]; return say('Opened ' + page) }
    const typing = text.match(/^type (.+)/)
    if (typing) {
      const el = document.querySelector('main input:not([type="hidden"]):not([type="password"]),main textarea')
      if (!el) return say('There is no text box here')
      el.focus(); document.execCommand('selectAll'); document.execCommand('insertText', false, typing[1]); return say('Typed. Say click send or click add.')
    }
    const press = text.match(/^(?:click|press|tap|select|choose|start|finish) (.+)/)
    if (press) {
      const want = /^(start|finish)/.test(text) ? text : press[1]
      const hit = clickable().find(e => label(e).toLowerCase().includes(want))
      if (hit) { hit.click(); return say('Done') }
      return say(`I cannot find ${want}. Say what can I click.`)
    }
    if (!sessionStorage.getItem('token')) return say('Please log in first. Say log in.')
    const r = await api('/voice/coach-response', { text: heard.slice(0, 300) })
    setStatus(r.reply)
    return r.audio ? play(r.audio) : say(r.reply)
  }

  useEffect(() => {
    sessionStorage.setItem('voice', on ? '1' : '0')
    live.current = on
    if (!on) { setStatus(''); player.current.pause(); speechSynthesis.cancel(); return }
    let count
    const reps = new MutationObserver(() => { const n = document.querySelector('.arena .count')?.textContent; if (n && n !== count) { count = n; if (+n) speechSynthesis.speak(new SpeechSynthesisUtterance(n)) } })
    reps.observe(document.body, { subtree: true, childList: true, characterData: true })
    ;(async () => {
      await say('Voice mode on.')
      while (live.current) {
        try {
          if (!sessionStorage.getItem('token')) { await login(); continue }
          const heard = await listen()
          if (heard && live.current) await command(heard)
        } catch (e) {
          await say(e.name === 'NotAllowedError' ? 'Please allow the microphone, then turn voice mode on again.' : e.message)
          if (e.name === 'NotAllowedError') setOn(false)
          await new Promise(r => setTimeout(r, 3000))
        }
      }
    })()
    return () => { live.current = false; reps.disconnect() }
  }, [on])

  useEffect(() => {
    const key = e => { if (e.altKey && e.code === 'KeyV') setOn(v => !v) }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  // hands free "voice mode on" once the microphone has been allowed
  useEffect(() => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (on || !Speech) return
    let wake, stop = false
    navigator.permissions?.query({ name: 'microphone' }).then(p => {
      if (p.state !== 'granted' || stop) return
      wake = new Speech(); wake.continuous = true; wake.lang = 'en-IN'
      wake.onresult = e => { if (/voice mode on/i.test(e.results[e.results.length - 1][0].transcript)) setOn(true) }
      wake.onend = () => { if (!stop) wake.start() }
      wake.start()
    }).catch(() => {})
    return () => { stop = true; wake?.abort() }
  }, [on])

  return (
    <div className="voice" data-notranslate>
      <button aria-label={on ? 'Turn voice mode off' : 'Turn voice mode on. Shortcut Alt V'} aria-pressed={on} onClick={() => setOn(!on)}>{on ? 'Voice on' : 'Voice mode'}</button>
      {status && <p>{status}</p>}
    </div>)
}
