import { useEffect, useRef, useState } from 'react'
import { api } from './api'
import Avatar from './Avatar'
import { useI18n } from './i18n'
import { Ring, Waveform, playAudioBase64, speakBrowserFallback, useToast } from './ui'
import { IconMic, IconStop, IconVolume, IconSpark, IconCrown, IconCheck, IconDrop } from './Icons'

const COACH_LANGS = [
  ['auto', 'Auto'], ['en-IN', 'English'], ['hi-IN', 'हिन्दी'], ['bn-IN', 'বাংলা'], ['ta-IN', 'தமிழ்'],
  ['te-IN', 'తెలుగు'], ['kn-IN', 'ಕನ್ನಡ'], ['ml-IN', 'മലയാളം'], ['mr-IN', 'मराठी'], ['gu-IN', 'ગુજરાતી'],
  ['pa-IN', 'ਪੰਜਾਬੀ'], ['od-IN', 'ଓଡ଼ିଆ'], ['as-IN', 'অসমীয়া (text)'], ['ur-IN', 'اردو (text)'],
  ['ne-IN', 'नेपाली (text)'], ['kok-IN', 'कोंकणी (text)'], ['mai-IN', 'मैथिली (text)'], ['sd-IN', 'سنڌي (text)'],
  ['sa-IN', 'संस्कृतम् (text)'], ['doi-IN', 'डोगरी (text)'],
]

const QUICK_PROMPTS = [
  'What is my rank and score?',
  'Log 500 ml water',
  'How is my streak going?',
  'Show my recent runs',
  'Log 2 masala dosa 380 kcal',
]

export default function Extras({ tick, onSaved, show }) {
  const { lang, t } = useI18n()
  const toast = useToast()
  const [board, setBoard] = useState(null)
  const [today, setToday] = useState(null)
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [rec, setRec] = useState(false)
  const [thinking, setThinking] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [language, setLanguage] = useState(lang || 'auto')
  const [mealText, setMealText] = useState('')
  const [mealBusy, setMealBusy] = useState(false)
  const [mealFound, setMealFound] = useState(null)
  const recorder = useRef()
  const scrollRef = useRef()

  useEffect(() => { if (lang && language !== 'auto') setLanguage(lang) }, [lang])
  const fail = e => { setError(e.message); toast(e.message, 'err') }
  useEffect(() => {
    api('/leaderboard').then(setBoard).catch(fail)
    api('/today').then(setToday).catch(fail)
  }, [tick])
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [history.length, thinking])

  const log = body => api('/logs', body).then(() => {
    toast(`Logged ${body.name} (${body.amount} ${body.kind === 'water' ? 'ml' : 'kcal'})`)
    onSaved?.()
  }).catch(fail)

  function handleCoachReply(r) {
    setError('')
    setThinking(false)
    setHistory(h => [...h, r])
    setSpeaking(true)
    if (r.audio) playAudioBase64(r.audio)
    else if (r.reply) speakBrowserFallback(r.reply, r.language || language)
    setTimeout(() => setSpeaking(false), 4500)
  }

  function askText(text) {
    if (!text?.trim()) return
    setThinking(true); setError('')
    api('/voice/coach-response', { text: text.trim(), language })
      .then(handleCoachReply)
      .catch(e => { setThinking(false); fail(e) })
  }

  async function talk() {
    if (rec) return recorder.current?.stop()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const m = recorder.current = new MediaRecorder(stream), parts = []
      m.ondataavailable = e => parts.push(e.data)
      m.onstop = async () => {
        clearTimeout(timer); setRec(false); setThinking(true)
        stream.getTracks().forEach(tr => tr.stop())
        const body = new FormData()
        body.append('file', new Blob(parts, { type: m.mimeType }), 'speech.webm')
        api(`/voice/transcribe?language=${language}`, body)
          .then(handleCoachReply)
          .catch(e => { setThinking(false); fail(e) })
      }
      const timer = setTimeout(() => m.state === 'recording' && m.stop(), 15000)
      m.start(); setRec(true)
    } catch (e) { fail(e) }
  }

  async function estimateMeal(e) {
    e.preventDefault()
    if (!mealText.trim()) return
    setMealBusy(true); setMealFound(null); setError('')
    try {
      setMealFound(await api('/nutrition/estimate', { query: mealText.trim() }))
    } catch (err) { fail(err) }
    setMealBusy(false)
  }

  const submit = fn => e => { e.preventDefault(); fn(Object.fromEntries(new FormData(e.target))); e.target.reset() }

  return (
    <>
      {error && <p role="alert" className="text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 my-3 text-sm">{error}</p>}

      {show === 'today' && today && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="!m-0">{t('todayChallenges')}</h2>
            <span className="badge gold">{today.water_ml} ml · {today.food_kcal} kcal</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {today.challenges.map((c, idx) => {
              const color = ['#ffb547', '#2ce6a8', '#8b6bff', '#38bdf8'][idx % 4]
              const done = c.done >= c.target
              return (
                <div key={c.title} className="panel tilt-card flex items-center gap-4 !p-4">
                  <Ring value={c.done} max={c.target} color={done ? '#2ce6a8' : color} size={68} stroke={7} />
                  <div>
                    <b className="block text-sm">{c.title}</b>
                    <span className="text-xs text-mute">{c.done} / {c.target} reps</span>
                    {done && <span className="badge emerald !text-[10px] mt-1"><IconCheck size={11} /> Done</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {show === 'coach' && (
        <div className="grid lg:grid-cols-5 gap-5 items-start">
          {/* Speaking 3D Virtual Coach Avatar */}
          <section className="lg:col-span-2 glow-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="badge violet"><i className="live-dot" /> Virtual Coach</span>
              <Waveform active={rec || thinking || speaking} />
            </div>
            <div className="stage h-[390px]">
              <Avatar gender="female" variant="coach" speaking={speaking || thinking} />
            </div>
            <p className="text-xs text-mute m-0">Your 3D coach animates live while replying via Bulbul TTS. Change voice persona anytime in Avatar & Voice Studio.</p>
          </section>

          <section className="lg:col-span-3 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="!m-0">AI Voice Coach (19 Languages)</h2>
              <span className="badge violet">Saaras → 105B → Mayura → Bulbul</span>
            </div>

            <div className="chips" role="group" aria-label="Reply language">
              {COACH_LANGS.map(([k, n]) => (
                <button key={k} type="button" aria-pressed={language === k} disabled={rec} onClick={() => setLanguage(k)}>{n}</button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map(p => (
                <button key={p} type="button" className="btn-ghost !py-1.5 !px-3.5 !text-xs" onClick={() => askText(p)} disabled={thinking}>
                  <IconSpark size={12} /> {p}
                </button>
              ))}
            </div>

            <div ref={scrollRef} className="chatbox rounded-2xl bg-black/25 border border-white/10 !p-4 !h-[38vh]">
              {!history.length && (
                <div className="text-center text-mute my-auto space-y-2 py-8">
                  <IconMic size={28} className="mx-auto text-gold" />
                  <p className="text-sm">Speak in Hindi, Tamil, Telugu, Hinglish or any of 19 Indian languages — or tap a prompt above.</p>
                </div>
              )}
              {history.map((msg, i) => (
                <div key={i} className="space-y-2">
                  <div className="bubble me ml-auto"><b>You</b><p>{msg.heard}</p></div>
                  <div className="bubble">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <b>FitVerse Coach</b>
                      {(msg.pipeline || []).map(p => <span key={p} className="text-[10px] px-2 py-0.5 rounded bg-violet-500/20 text-violet-200">{p}</span>)}
                    </div>
                    <p>{msg.reply}</p>
                    {msg.audio && (
                      <button type="button" onClick={() => { setSpeaking(true); playAudioBase64(msg.audio); setTimeout(() => setSpeaking(false), 4000) }}>
                        <IconVolume size={13} /> Replay voice
                      </button>
                    )}
                    {msg.actions?.map((a, idx) => a.type === 'log' ? (
                      <button key={idx} type="button" className="btn !py-1.5 !px-3.5 !text-xs mt-2 !no-underline !text-[#160c02]" onClick={() => log({ kind: a.kind, name: a.name, amount: a.amount })}>
                        <IconCheck size={13} /> Confirm: {a.name} ({a.amount} {a.kind === 'water' ? 'ml' : 'kcal'})
                      </button>
                    ) : (
                      <p key={idx} className="text-xs text-emerald mt-1">Suggested workout: open Workout → {a.exercise}.</p>
                    ))}
                  </div>
                </div>
              ))}
              {thinking && <div className="bubble"><span className="text-sm text-mute">Sarvam AI is thinking…</span></div>}
            </div>

            <div className="flex flex-wrap gap-2">
              <button className={rec ? 'btn-emerald' : 'btn-ai'} onClick={talk} disabled={thinking}>
                {rec ? <><IconStop size={16} /> Stop & Send</> : <><IconMic size={16} /> Speak</>}
              </button>
              <form className="flex-1 flex gap-2 min-w-[220px]" onSubmit={submit(b => askText(b.text))}>
                <input className="field" name="text" required placeholder="Ask about your score, streak, runs, or log water…" />
                <button className="btn" disabled={thinking}>Send</button>
              </form>
            </div>
          </section>
        </div>
      )}

      {show === 'food' && (
        <div className="space-y-4">
          {today && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="panel flex items-center gap-5">
                <Ring value={today.food_kcal} max={2200} color="#ffb547" size={86} stroke={8} label={`${today.food_kcal}`} />
                <div>
                  <h3 className="text-lg">Calories today</h3>
                  <p className="text-sm text-mute">Goal ~2,200 kcal · logged today</p>
                </div>
              </div>
              <div className="panel flex items-center gap-5">
                <Ring value={today.water_ml} max={3000} color="#38bdf8" size={86} stroke={8} label={`${Math.round(today.water_ml / 100) / 10}L`} />
                <div>
                  <h3 className="text-lg flex items-center gap-1.5"><IconDrop size={18} className="text-sky-400" /> Hydration</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {[250, 500, 1000].map(ml => (
                      <button key={ml} className="btn-ghost !py-1 !px-3 !text-xs" onClick={() => log({ kind: 'water', name: 'Water', amount: ml })}>+{ml} ml</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <section className="glow-card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="!m-0">AI Desi Meal Estimator</h2>
              <span className="badge violet">Sarvam 105B</span>
            </div>
            <p className="text-sm text-mute">Describe any Indian or global meal (e.g. <i>"2 masala dosa with sambar"</i>) and review macros before logging.</p>
            <form className="flex flex-wrap gap-2" onSubmit={estimateMeal}>
              <input className="field flex-1 min-w-[220px]" value={mealText} onChange={e => setMealText(e.target.value)} placeholder="Describe what you ate…" required />
              <button className="btn-ai" disabled={mealBusy}>{mealBusy ? 'Estimating…' : 'Estimate Macros'}</button>
            </form>
            {mealFound && (
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <b className="text-lg">{mealFound.name}</b>
                  <span className="badge gold">{mealFound.calories} kcal · {mealFound.serving}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="rounded-xl bg-black/30 p-2"><b className="text-emerald block">{mealFound.protein_g}g</b><span className="text-xs text-mute">Protein</span></div>
                  <div className="rounded-xl bg-black/30 p-2"><b className="text-gold block">{mealFound.carbs_g}g</b><span className="text-xs text-mute">Carbs</span></div>
                  <div className="rounded-xl bg-black/30 p-2"><b className="text-violet block">{mealFound.fat_g}g</b><span className="text-xs text-mute">Fat</span></div>
                </div>
                {mealFound.tip && <p className="text-xs text-mute">{mealFound.tip}</p>}
                <button className="btn" onClick={() => { log({ kind: 'food', name: mealFound.name, amount: mealFound.calories }); setMealFound(null); setMealText('') }}>
                  <IconCheck size={16} /> Confirm & Log {mealFound.calories} kcal
                </button>
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2>Manual food log</h2>
            <form className="grid sm:grid-cols-3 gap-2" onSubmit={submit(b => log({ kind: 'food', name: b.name, amount: Number(b.amount) }))}>
              <input className="field" name="name" required placeholder="Food item" />
              <input className="field" name="amount" type="number" min="1" max="5000" required placeholder="Calories (kcal)" />
              <button className="btn">Log food</button>
            </form>
          </section>
        </div>
      )}

      {show === 'board' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="!m-0">Global Leaderboard</h2>
            {board && <span className="badge gold">Your Rank: #{board.me.rank} · {board.me.score} XP</span>}
          </div>
          {board && (
            <>
              <div className="grid sm:grid-cols-3 gap-3">
                {board.top.slice(0, 3).map((r, i) => (
                  <div key={r.rank} className={`panel card-accent text-center ${i === 0 ? 'glow-card' : ''}`}>
                    <div className="flex justify-center mb-1.5">
                      <span className={`w-12 h-12 rounded-2xl grid place-items-center ${i === 0 ? 'bg-[#ffb547]/20 text-gold' : 'bg-white/10 text-ink-soft'}`}>
                        {i === 0 ? <IconCrown size={24} /> : <span className="font-extrabold text-lg">#{i + 1}</span>}
                      </span>
                    </div>
                    <b className="text-lg block">{r.username}</b>
                    <span className="text-xs text-mute block">{r.country}</span>
                    <div className="num text-2xl font-bold text-gold mt-2">{r.score} XP</div>
                    {i === 0 && r.score > 0 && <span className="badge gold mt-2">The Conqueror</span>}
                  </div>
                ))}
              </div>
              <div className="overflow-x-auto">
                <table>
                  <thead><tr><th>Rank</th><th>Athlete</th><th>Country</th><th>XP Score</th></tr></thead>
                  <tbody>
                    {board.top.map(r => (
                      <tr key={r.rank} className={r.me ? 'bg-[#ffb547]/10 font-bold' : ''}>
                        <td>#{r.rank}</td>
                        <td>{r.username} {r.me && <span className="badge gold !text-[10px]">You</span>}</td>
                        <td className="text-mute">{r.country}</td>
                        <td className="num text-gold font-bold">{r.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}
    </>
  )
}
