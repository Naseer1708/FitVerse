import { useEffect, useRef, useState } from 'react'
import { api } from './api'

const PAGES = { home: '/', dashboard: '/', workout: '/workout', squad: '/rivalry', lobby: '/rivalry', run: '/run', coach: '/coach', chat: '/chat', contest: '/events', clash: '/events/weekly',
  friend: '/friends', nutrition: '/food', food: '/food', studio: '/studio', avatar: '/studio', rank: '/board', leaderboard: '/board', health: '/health' }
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

const pairs = t => { const x = t.toLowerCase().replace(/[^a-z0-9]/g, ''); return Array.from({ length: Math.max(0, x.length - 1) }, (_, i) => x.slice(i, i + 2)) }
const alike = (a, b) => { const x = pairs(a), y = pairs(b); if (!x.length || !y.length) return 0; const left = [...y]; let n = 0; for (const p of x) { const i = left.indexOf(p); if (i >= 0) { n++; left.splice(i, 1) } } return 2 * n / (x.length + y.length) }
function closest(said) {
  let best, top = 0
  for (const e of clickable()) { const t = label(e).toLowerCase().slice(0, 60), score = t.includes(said) ? 1 : alike(said, t); if (score > top) { top = score; best = e } }
  return top >= 0.45 ? best : null
}

const GUIDE = {
  '/': 'This is home. You can say workout, squads, run, coach, chat, contests, friends, nutrition, studio or ranks.',
  '/workout': 'Workout page. Say start squats, start push ups or start curls, and finish when done.',
  '/rivalry': 'Squad lobby. You can say quick match, create squad, start, invite a friend, mic on, or leave squad.',
  '/run': 'Outdoor run. You can say start, pause, resume or finish.',
  '/coach': 'AI coach. Ask about your progress or log food and water. It uses Sarvam Saaras, 105 B and Bulbul.',
  '/chat': 'Global chat. Say type and your message, then send. Sarvam Prism checks messages and Mayura translates them.',
  '/events': 'Contests page. Say read screen to hear the competitions and countdowns.',
  '/friends': 'Friends. Say type and a username, then add. Say accept to accept a request.',
  '/food': 'Nutrition. Tell me what you ate or drank. You can also scan a food label with Sarvam Document A I.',
  '/studio': 'Avatar studio. Say the option you want, such as female, glasses or happy, then save.',
  '/board': 'Leaderboard. Say read screen to hear the ranks.',
}

export default function VoiceAgent() {
  const [on, setOn] = useState(() => sessionStorage.getItem('voice') === '1'), [status, setStatus] = useState('')
  const live = useRef(false), player = useRef(new Audio())

  async function say(text) {
    if (!live.current) return
    setStatus(text)
    try { await play((await api('/agent/say', { text: text.slice(0, 600) })).audio) }
    catch { await new Promise(done => { const u = new SpeechSynthesisUtterance(text); u.voice = speechSynthesis.getVoices().find(x => /female|zira|heera|neerja|samantha|veena/i.test(x.name)) || null; u.onend = u.onerror = done; speechSynthesis.speak(u) }) }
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
    let spoke = false, quiet = Date.now(), floor = 0
    const begun = Date.now()
    rec.start(); setStatus('Listening…')
    const watch = setInterval(() => {
      meter.getByteTimeDomainData(data)
      const level = data.reduce((m, x) => Math.max(m, Math.abs(x - 128)), 0)
      if (Date.now() - begun < 300) floor = Math.max(floor, Math.min(level, 20))
      else if (level > floor + 9) { spoke = true; quiet = Date.now() }
      if (!live.current || (spoke && Date.now() - quiet > (exact ? 1500 : 800)) || Date.now() - begun > (spoke ? (exact ? 12000 : 6000) : 7000)) { clearInterval(watch); rec.stop() }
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
  const wait = ms => new Promise(r => setTimeout(r, ms))
  const loggedIn = () => !!sessionStorage.getItem('token')
  const box = name => document.querySelector(`form [name="${name === 'username' ? 'email' : 'password'}"]`)
  const set = (el, value) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })) }
  const press = words => { const hit = closest(words); hit?.click(); return !!hit }

  const loginError = () => [...document.querySelectorAll('form div, form p, [role="alert"]')].map(e => e.childElementCount > 1 ? '' : e.innerText.trim()).find(t => /wrong|blocked|too many|invalid|waking|failed/i.test(t) && t.length < 160) || ''
  // what this page offers, and which Sarvam products power it
  const guide = () => GUIDE[location.hash.replace('#', '').split('?')[0] || '/'] || `You can press: ${clickable().slice(0, 8).map(label).join(', ')}.`
  // credentials are heard and filled here; they are never sent to the language model
  async function fill(field) {
    clickable().find(e => /^log ?in$/i.test(label(e)))?.click()
    await wait(300)
    const el = box(field)
    if (!el) return say('The login form is not on this screen.')
    set(el, ''); el.scrollIntoView({ block: 'center' })
    const heard = await ask(field === 'username' ? 'Tell me your username or email.' : 'Spell your password, or say type to use the keyboard. People nearby may hear you.', true)
    if (!live.current) return
    if (field === 'password' && /^type\b/i.test(heard)) { el.focus(); return say('Type it and press Enter.') }
    set(el, spelled(heard))
    await say(field === 'username' ? `Username filled. I heard ${spelled(heard).split('').join(' ')}.` : `Password filled, ${spelled(heard).length} characters.`)
  }
  async function submit() {
    const form = box('password')?.form
    if (!form) return
    form.requestSubmit()
    await say('Checking your details.')
    let error = ''
    for (let i = 0; i < 90 && live.current && !loggedIn() && !error; i++) { await wait(1000); error = loginError() }
    if (loggedIn()) { await wait(1500); return say('You are logged in. ' + guide()) }
    await say(error ? `Login failed. ${error}. Let us enter both again.` : 'The server has not answered yet. I will try again.')
    if (error) { set(box('username'), ''); set(box('password'), '') }
  }
  // on the login screen, ask for whatever is still empty
  async function login() {
    const user = box('username'), pass = box('password')
    if (user && !user.value) return fill('username')
    if (pass && !pass.value && document.activeElement !== pass) return fill('password')
    if (pass?.value) return submit()
    const heard = await listen()
    if (heard) await command(heard)
  }
  async function run(a, heard) {
    if (a.do === 'off') return setOn(false)
    if (a.do === 'fill') return fill(a.field === 'password' ? 'password' : 'username')
    if (a.do === 'open' && loggedIn()) { location.hash = PAGES[String(a.page).replace(/s$/, '')] ?? '/'; return wait(900) }
    if (a.do === 'workout' && loggedIn()) {
      location.hash = '/workout'; await wait(900)
      press(String(a.exercise || 'squat')); await wait(900)
      if (!press('start workout')) await say('The workout screen is still loading. Say start workout again.')
      return
    }
    if (a.do === 'finish') return press('finish')
    if (a.do === 'click') { if (!press(String(a.label))) await say('I could not find that here.'); return wait(700) }
    if (a.do === 'back') return history.back()
    if (a.do === 'scroll') return window.scrollBy({ top: innerHeight * (a.dir === 'up' ? -.8 : .8), behavior: 'smooth' })
    if (a.do === 'logout') return press('log out')
    if (a.do === 'read') return say((document.querySelector('main')?.innerText || 'Nothing to read').replace(/\s+/g, ' '))
    if (a.do === 'type') { const el = document.querySelector('main input:not([type="hidden"]):not([type="password"]),main textarea'); if (el) { el.focus(); document.execCommand('selectAll'); document.execCommand('insertText', false, String(a.value)) } return }
    if (a.do === 'ask_coach' && loggedIn()) { const r = await api('/voice/coach-response', { text: heard.slice(0, 300) }); setStatus(r.reply); return r.audio ? play(r.audio) : say(r.reply) }
  }
  async function command(heard) {
    if (/voice mode (off|of)/i.test(heard)) { await say('Voice mode off.'); return setOn(false) }
    setStatus(`You said: ${heard}`)
    let plan
    try {
      plan = await api('/agent/think', { text: heard.slice(0, 300), page: location.hash || '/', logged_in: loggedIn(), buttons: clickable().slice(0, 50).map(e => label(e).slice(0, 40)) })
    } catch {  // language model unavailable: press the closest button
      return say(press(heard.toLowerCase().replace(/[.!?]/g, '')) ? 'Done' : 'I could not reach my brain. Please try again.')
    }
    if (plan.say) await say(plan.say)
    for (const a of plan.actions) if (live.current) await run(a, heard)
  }

  useEffect(() => {
    sessionStorage.setItem('voice', on ? '1' : '0')
    live.current = on
    if (!on) { setStatus(''); player.current.pause(); speechSynthesis.cancel(); return }
    let count
    const reps = new MutationObserver(() => { const n = document.querySelector('.arena .count')?.textContent; if (n && n !== count) { count = n; if (+n) speechSynthesis.speak(new SpeechSynthesisUtterance(n)) } })
    reps.observe(document.body, { subtree: true, childList: true, characterData: true })
    const arrived = () => setTimeout(() => loggedIn() && say(guide()), 700)
    addEventListener('hashchange', arrived)
    ;(async () => {
      await say('Voice mode on. I am Nova. Speak naturally.')
      while (live.current) {
        try {
          if (!loggedIn()) { await login(); continue }
          const heard = await listen()
          if (heard && live.current) await command(heard)
        } catch (e) {
          await say(e.name === 'NotAllowedError' ? 'Please allow the microphone, then turn voice mode on again.' : e.message)
          if (e.name === 'NotAllowedError') setOn(false)
          await new Promise(r => setTimeout(r, 3000))
        }
      }
    })()
    return () => { live.current = false; reps.disconnect(); removeEventListener('hashchange', arrived) }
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
      wake.onresult = e => { if (/voice mode on|hey nova/i.test(e.results[e.results.length - 1][0].transcript)) setOn(true) }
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
