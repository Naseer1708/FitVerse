import { useEffect, useRef, useState } from 'react'
import { api } from './api'

export default function Extras({ tick, onSaved, show }) {
  const [board, setBoard] = useState(null), [today, setToday] = useState(null)
  const [coach, setCoach] = useState(null), [error, setError] = useState(''), [rec, setRec] = useState(false)
  const recorder = useRef()
  const [language, setLanguage] = useState('auto')
  const fail = e => setError(e.message)
  useEffect(() => { api('/leaderboard').then(setBoard).catch(fail); api('/today').then(setToday).catch(fail) }, [tick])
  const log = body => api('/logs', body).then(onSaved).catch(fail)
  function play(r) { setCoach(r); setError(''); if (r.audio) new Audio('data:audio/wav;base64,' + r.audio).play() }
  async function talk() {
    if (rec) return recorder.current.stop()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const m = recorder.current = new MediaRecorder(stream), parts = []
      m.ondataavailable = e => parts.push(e.data)
      m.onstop = async () => {
        clearTimeout(timer); setRec(false); stream.getTracks().forEach(t => t.stop())
        const body = new FormData(); body.append('file', new Blob(parts, { type: m.mimeType }), 'speech.webm')
        api(`/voice/transcribe?language=${language}`, body).then(play).catch(fail)
      }
      const timer = setTimeout(() => m.state === 'recording' && m.stop(), 15000)
      m.start(); setRec(true)
    } catch (e) { fail(e) }
  }
  const submit = fn => e => { e.preventDefault(); fn(Object.fromEntries(new FormData(e.target))); e.target.reset() }
  return (<>
    {error && <p role="alert" className="text-red-400 mt-4">{error}</p>}
    {show === 'today' && today && <section className="mt-8"><h2 className="text-xl">Today’s challenges</h2>
      {today.challenges.map(c => <label key={c.title} className="block mt-2">{c.title}: {c.done}/{c.target}<progress className="w-full" value={c.done} max={c.target} /></label>)}</section>}
    {show === 'coach' && <section className="mt-8 space-y-3"><h2 className="text-xl">Voice coach</h2>
      <div className="chips" role="group" aria-label="Reply language">{[['auto', 'Auto (same as you)'], ['en-IN', 'English'], ['hi-IN', 'हिन्दी'], ['bn-IN', 'বাংলা'], ['ta-IN', 'தமிழ்'], ['te-IN', 'తెలుగు'], ['kn-IN', 'ಕನ್ನಡ'], ['ml-IN', 'മലയാളം'], ['mr-IN', 'मराठी'], ['gu-IN', 'ગુજરાતી'], ['pa-IN', 'ਪੰਜਾਬੀ'], ['od-IN', 'ଓଡ଼ିଆ'], ['as-IN', 'অসমীয়া (text)'], ['ur-IN', 'اردو (text)'], ['ne-IN', 'नेपाली (text)'], ['kok-IN', 'कोंकणी (text)'], ['mai-IN', 'मैथिली (text)'], ['sd-IN', 'سنڌي (text)'], ['sa-IN', 'संस्कृतम् (text)'], ['doi-IN', 'डोगरी (text)']].map(([k, n]) => <button key={k} type="button" aria-pressed={language === k} disabled={rec} onClick={() => setLanguage(k)}>{n}</button>)}</div>
      <button className="btn" onClick={talk}>{rec ? 'Stop and send' : 'Speak'}</button>
      <form onSubmit={submit(b => api('/voice/coach-response', { ...b, language }).then(play).catch(fail))}>
        <input className="field" name="text" required placeholder="Or type: what is my score?" /></form>
      {coach && <p>You: {coach.heard}<br />Coach: {coach.reply}</p>}
      {coach?.actions?.map(a => a.type === 'log'
        ? <button key="log" className="btn" onClick={() => { setCoach({ ...coach, actions: [] }); log({ kind: a.kind, name: a.name, amount: a.amount }) }}>Confirm: log {a.name}, {a.amount} {a.kind === 'water' ? 'ml' : 'kcal'}</button>
        : <p key="workout">Open Workout, choose {a.exercise} and start the camera.</p>)}
    </section>}
    {show === 'food' && <section className="mt-8 space-y-3"><h2 className="text-xl">Food and water today</h2>
      {today && <p>{today.food_kcal} kcal eaten, {today.water_ml} ml water</p>}
      <form className="flex flex-wrap gap-2" onSubmit={submit(b => log({ kind: 'food', name: b.name, amount: Number(b.amount) }))}>
        <input className="field" name="name" required placeholder="Food" />
        <input className="field" name="amount" type="number" min="1" max="5000" required placeholder="Calories (kcal)" />
        <button className="btn">Log food</button></form>
      <button className="btn" onClick={() => log({ kind: 'water', name: 'Water', amount: 250 })}>Add 250 ml water</button>
    </section>}
    {show === 'board' && <section className="mt-8"><h2 className="text-xl">Global leaderboard</h2>
      {board && <><p>Your rank: {board.me.rank}</p><ol>{board.top.map(r =>
        <li key={r.rank} className={r.me ? 'text-[#6d3df2]' : ''}>{r.rank}. {r.username}, {r.country}: {r.score}{r.rank === 1 && r.score > 0 && ' 🏆 The Conqueror'}</li>)}</ol></>}
    </section>}
  </>)
}
