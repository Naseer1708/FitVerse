import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { api } from './api'
import { usePresence } from './Squad'
import { useI18n } from './i18n'
import { Ring, playAudioBase64, speakBrowserFallback } from './ui'

const getAll = t => [
  ['/workout', '🏋️', t('navWorkout'), 'Camera counts your reps'],
  ['/plan', '🧬', t('navPlan'), '7-day workout & Desi diet'],
  ['/coach', '🎙️', t('navCoach'), 'Voice AI in 19 languages'],
  ['/rivalry', '⚔️', t('navLobby'), '4-player 3D rep battles'],
  ['/run', '🏃', t('navRun'), 'GPS route & live pace'],
  ['/food', '🥗', t('navFood'), 'Scan labels & Desi meals'],
  ['/chat', '💬', t('navChat'), 'Prism-safe global chat'],
  ['/events', '🏆', t('navEvents'), 'Weekly Clash & prizes'],
  ['/friends', '🤝', t('navFriends'), 'Add & compare stats'],
  ['/studio', '🎨', t('navStudio'), 'Customize your 3D rig'],
  ['/board', '📊', t('navBoard'), 'Rise to The Conqueror'],
  ['/sarvam', '⚡', t('navSarvam'), '7-model live engine hub'],
]

export function Hub() {
  const { t } = useI18n()
  const ALL = getAll(t)
  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="!m-0 !text-2xl">{t('everythingTitle')}</h2>
        <span className="badge gold">12 Live Modules</span>
      </div>
      <div className="hub">
        {ALL.map(([to, icon, name, hint], i) => (
          <Link key={to} to={to} style={{ '--h': (i * 31) % 360 }}>
            <span>{icon}</span>
            <b>{name}</b>
            <small>{hint}</small>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function Dock() {
  const { invite } = usePresence()
  const go = useNavigate()
  const { t } = useI18n()
  const dockItems = [
    ['/', '🏠', 'Home'],
    ['/workout', '🏋️', t('navWorkout')],
    ['/plan', '🧬', t('navPlan')],
    ['/coach', '🎙️', t('navCoach')],
    ['/rivalry', '⚔️', t('navLobby')],
    ['/food', '🥗', t('navFood')],
    ['/chat', '💬', t('navChat')],
    ['/sarvam', '⚡', 'AI Hub'],
  ]
  return (
    <>
      {invite && (
        <button className="invite" onClick={() => go('/rivalry', { state: { join: invite } })}>
          ⚔️ Friend invite! Join Squad
        </button>
      )}
      <nav className="dock" aria-label="Quick dock">
        {dockItems.map(([to, icon, name]) => (
          <NavLink key={to} to={to} end={to === '/'}>
            <span>{icon}</span>{name}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export function Banner({ path }) {
  const { t } = useI18n()
  const item = getAll(t).find(a => a[0] === path)
  if (!item) return null
  return (
    <div className="pagehead">
      <div className="flex items-center gap-4">
        <div className="pagehead-icon">{item[1]}</div>
        <div>
          <h1>{item[2]}</h1>
          <p>{item[3]}</p>
        </div>
      </div>
      <span className="badge violet"><i className="live-dot" />FitVerse Studio</span>
    </div>
  )
}

export function DailyBriefing() {
  const { lang, t } = useI18n()
  const [brief, setBrief] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function load(withAudio = false) {
    setBusy(true); setErr('')
    try {
      const out = await api('/ai/briefing', { language: lang, with_audio: withAudio })
      setBrief(out)
      if (withAudio && !playAudioBase64(out.audio)) speakBrowserFallback(out.text, lang)
    } catch (e) {
      setErr(e.message)
    }
    setBusy(false)
  }

  return (
    <div className="panel glow-card my-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5">
          <span className="badge violet">Sarvam 105B + Bulbul</span>
          <h2 className="!m-0 !text-lg">{t('dailyBriefing')}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost !py-2 !px-4 !text-xs" disabled={busy} onClick={() => load(false)}>
            {busy ? 'Thinking…' : brief ? 'Refresh' : t('generateBriefing')}
          </button>
          <button className="btn-ai !py-2 !px-4 !text-xs" disabled={busy} onClick={() => load(true)}>
            🔊 {t('listenBriefing')}
          </button>
        </div>
      </div>
      {err && <p role="alert" className="text-rose-300 text-sm">{err}</p>}
      {brief ? (
        <div className="space-y-2 mt-2">
          <p className="text-[15px] leading-relaxed text-[#f1f3fa]">{brief.text}</p>
          <div className="flex flex-wrap gap-2 text-xs text-mute">
            <span className="badge emerald">Engine: {brief.source}</span>
            <span className="badge">{brief.language}</span>
          </div>
        </div>
      ) : (
        <p className="text-sm text-mute">Tap <b>{t('generateBriefing')}</b> for a personalized coaching pulse based on your streak, reps, runs, and nutrition in your selected Indian language.</p>
      )}
    </div>
  )
}

export function Charts({ tick }) {
  const [w, setW] = useState(null)
  useEffect(() => { api('/week').then(setW).catch(() => {}) }, [tick])
  if (!w) return null
  const max = Math.max(1, ...w.days.map(d => d.reps))
  const { squat, pushup, curl } = w.kinds
  const sum = squat + pushup + curl
  const total = sum || 1
  const a = (squat / total) * 100
  const b = a + (pushup / total) * 100

  return (
    <div className="grid md:grid-cols-2 gap-4 my-4">
      <div className="panel tilt-card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="!m-0">Weekly Reps</h2>
          <span className="badge gold">{sum} total</span>
        </div>
        <div className="bars">
          {w.days.map((d, i) => (
            <div key={i}>
              <b>{d.reps}</b>
              <i style={{ height: `${(d.reps / max) * 118 + 6}px` }} />
              <span>{d.day}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="panel tilt-card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="!m-0">Training Mix</h2>
          <Ring value={sum} max={Math.max(100, sum)} size={48} stroke={5} label={sum ? '✓' : '0'} color="#2ce6a8" />
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <div className="donut" style={{ background: sum ? `conic-gradient(#ffb547 0 ${a}%, #2ce6a8 0 ${b}%, #8b6bff 0)` : 'rgba(255,255,255,0.08)' }} />
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#ffb547]" />Squats: <b>{squat}</b></div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#2ce6a8]" />Push-ups: <b>{pushup}</b></div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#8b6bff]" />Curls: <b>{curl}</b></div>
          </div>
        </div>
      </div>
    </div>
  )
}
