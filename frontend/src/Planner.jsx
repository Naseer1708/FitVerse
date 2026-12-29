import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import { UI_LANGS, useI18n } from './i18n'
import { playAudioBase64, speakBrowserFallback, useToast } from './ui'

export default function Planner() {
  const { lang } = useI18n()
  const toast = useToast()
  const [goal, setGoal] = useState('consistency')
  const [level, setLevel] = useState('beginner')
  const [diet, setDiet] = useState('indian_veg')
  const [days, setDays] = useState(5)
  const [minutes, setMinutes] = useState(30)
  const [language, setLanguage] = useState(lang || 'en-IN')
  const [withAudio, setWithAudio] = useState(true)
  const [plan, setPlan] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function generate(e) {
    e.preventDefault()
    setBusy(true); setErr('')
    try {
      const out = await api('/ai/plan', {
        goal, level, diet, days_per_week: Number(days), minutes: Number(minutes), language, with_audio: withAudio,
      })
      setPlan(out)
      toast('7-Day AI Blueprint ready!')
      if (withAudio) {
        if (!playAudioBase64(out.audio)) speakBrowserFallback(`${out.title}. ${out.mantra}`, language)
      }
    } catch (e) {
      setErr(e.message)
      toast(e.message, 'err')
    }
    setBusy(false)
  }

  return (
    <div className="space-y-5">
      <section className="glow-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="badge violet mb-1">Sarvam 105B + Mayura + Bulbul TTS</span>
            <h2 className="!m-0">New Year Resolution & Desi Meal Architect</h2>
          </div>
          <span className="badge gold">Personalized in 5s</span>
        </div>

        <form onSubmit={generate} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="text-sm">
            <span className="block mb-1 text-mute font-medium">Primary Goal</span>
            <select className="field" value={goal} onChange={e => setGoal(e.target.value)}>
              <option value="consistency">Unbreakable Daily Habit</option>
              <option value="fat_loss">Fat Loss & Toning</option>
              <option value="muscle_gain">Strength & Lean Muscle</option>
              <option value="stamina">Cardio & Endurance</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="block mb-1 text-mute font-medium">Experience Level</span>
            <select className="field" value={level} onChange={e => setLevel(e.target.value)}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="block mb-1 text-mute font-medium">Indian Diet Preference</span>
            <select className="field" value={diet} onChange={e => setDiet(e.target.value)}>
              <option value="indian_veg">Indian Vegetarian</option>
              <option value="eggetarian">Eggetarian</option>
              <option value="non_veg">Non-Vegetarian</option>
              <option value="jain">Jain (No Onion/Garlic)</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="block mb-1 text-mute font-medium">Workout Days / Week: <b className="text-gold">{days}</b></span>
            <input type="range" min="2" max="7" value={days} onChange={e => setDays(e.target.value)} className="w-full accent-[#ffb547] mt-2" />
          </label>
          <label className="text-sm">
            <span className="block mb-1 text-mute font-medium">Minutes / Session: <b className="text-emerald">{minutes}m</b></span>
            <input type="range" min="10" max="90" step="5" value={minutes} onChange={e => setMinutes(e.target.value)} className="w-full accent-[#2ce6a8] mt-2" />
          </label>
          <label className="text-sm">
            <span className="block mb-1 text-mute font-medium">Briefing Language</span>
            <select className="field" value={language} onChange={e => setLanguage(e.target.value)}>
              {UI_LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </label>
          <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={withAudio} onChange={e => setWithAudio(e.target.checked)} className="accent-[#8b6bff] w-4 h-4" />
              Speak mantra aloud via Bulbul v4 Flash
            </label>
            <button className="btn-ai !px-7" disabled={busy}>
              {busy ? 'Generating with Sarvam 105B…' : '✨ Generate 7-Day Blueprint'}
            </button>
          </div>
        </form>
        {err && <p role="alert" className="text-rose-300 text-sm">{err}</p>}
      </section>

      {plan && (
        <div className="space-y-4">
          <section className="panel space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="!m-0 !text-2xl text-gradient">{plan.title}</h2>
                <p className="text-ink-soft italic mt-1">“{plan.mantra}”</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="badge gold">💧 {plan.daily_water_ml} ml/day</span>
                <span className="badge emerald">🥩 {plan.protein_g}g protein</span>
                <span className="badge violet">{plan.source}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {plan.audio && <button className="btn-ghost !py-1.5 !px-3.5 !text-xs" onClick={() => playAudioBase64(plan.audio)}>🔊 Replay Mantra</button>}
              <Link className="btn !py-1.5 !px-4 !text-xs" to="/workout">Start Day 1 Workout →</Link>
            </div>
          </section>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
            {(plan.days || []).map((d, i) => (
              <div key={i} className="panel tilt-card !p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="badge gold">{d.day}</span>
                  <span className="text-xs text-mute">{d.calories_target} kcal</span>
                </div>
                <h3 className="text-base">{d.focus}</h3>
                <p className="text-sm text-mute leading-relaxed">{d.workout}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <section className="space-y-3">
              <h2 className="!m-0">Daily Desi Meal Template</h2>
              <div className="space-y-2.5">
                {(plan.meals || []).map((m, i) => (
                  <div key={i} className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-gold">{m.slot}</span>
                    <p className="text-sm text-ink-soft mt-0.5">{m.dish}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="space-y-3">
              <h2 className="!m-0">Resolution Success Habits</h2>
              <div className="space-y-2.5">
                {(plan.tips || []).map((tip, i) => (
                  <div key={i} className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 text-sm flex gap-3">
                    <span className="text-emerald font-bold">0{i + 1}</span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  )
}
