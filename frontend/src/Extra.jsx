import { createPortal } from 'react-dom'
import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { api } from './api'
import { usePresence } from './Squad'
import { useI18n } from './i18n'
import { Ring, playAudioBase64, speakBrowserFallback } from './ui'
import {
  IconHome, IconDumbbell, IconPlan, IconMic, IconSwords, IconRun,
  IconNutrition, IconChat, IconTrophy, IconUsers, IconAvatar, IconChart,
  IconBolt, IconStethoscope, IconShield, IconVolume,
} from './Icons'

export const getModules = (t, isAdmin = false) => [
  ['/workout', IconDumbbell, t('navWorkout'), '6 camera exercises'],
  ['/rivalry', IconSwords, t('navLobby'), '4-slot live squad arena'],
  ['/events', IconTrophy, t('navEvents'), 'Badge race contests'],
  ['/plan', IconPlan, t('navPlan'), '7-day workout & Desi diet'],
  ['/coach', IconMic, t('navCoach'), 'Speaking 3D coach AI'],
  ['/health', IconStethoscope, 'Health Zone', '3D Doctor wellness AI'],
  ['/run', IconRun, t('navRun'), 'GPS route & live pace'],
  ['/food', IconNutrition, t('navFood'), 'Label OCR & Desi meals'],
  ['/chat', IconChat, t('navChat'), 'Dictate & Prism-safe chat'],
  ['/friends', IconUsers, t('navFriends'), 'Compare & invite friends'],
  ['/studio', IconAvatar, t('navStudio'), 'Avatar & Voice Studio'],
  ['/board', IconChart, t('navBoard'), 'Global XP rankings'],
  ['/sarvam', IconBolt, 'Sarvam AI', 'Live engine telemetry'],
  ...(isAdmin ? [['/admin', IconShield, 'Admin Panel', 'Moderation & contests']] : []),
]

export function Dock() {
  const { invite } = usePresence()
  const go = useNavigate()
  const { t } = useI18n()
  const items = [
    ['/', IconHome, 'Home'],
    ['/workout', IconDumbbell, t('navWorkout')],
    ['/rivalry', IconSwords, t('navLobby')],
    ['/events', IconTrophy, t('navEvents')],
    ['/coach', IconMic, t('navCoach')],
    ['/health', IconStethoscope, 'Health'],
    ['/food', IconNutrition, t('navFood')],
    ['/studio', IconAvatar, 'Studio'],
  ]
  return (
    <>
      {invite && (
        <button className="invite" onClick={() => go('/rivalry', { state: { join: invite } })}>
          <IconSwords size={18} /> Squad Invite! Join Lobby
        </button>
      )}
      {createPortal(<nav className="dock" aria-label="Primary dock">
        {items.map(([to, Icon, name]) => (
          <NavLink key={to} to={to} end={to === '/'}>
            <Icon size={20} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>, document.body)}
    </>
  )
}

export function Banner({ path }) {
  const { t } = useI18n()
  const all = getModules(t, true)
  const item = all.find(a => a[0] === path || (path.startsWith('/events/') && a[0] === '/events'))
  if (!item) return null
  const Icon = item[1]
  return (
    <div className="pagehead">
      <div className="flex items-center gap-4">
        <div className="pagehead-icon"><Icon size={28} /></div>
        <div>
          <h1>{item[2]}</h1>
          <p>{item[3]}</p>
        </div>
      </div>
      <span className="badge violet"><i className="live-dot" />FitVerse Arena</span>
    </div>
  )
}

export function DailyBriefing({ compact = false }) {
  const { lang, t } = useI18n()
  const [brief, setBrief] = useState(null)
  const [busy, setBusy] = useState(false)

  async function load(withAudio = false) {
    setBusy(true)
    try {
      const out = await api('/ai/briefing', { language: lang, with_audio: withAudio })
      setBrief(out)
      if (withAudio && !playAudioBase64(out.audio)) speakBrowserFallback(out.text, lang)
    } catch {}
    setBusy(false)
  }

  return (
    <div className={`panel glow-card ${compact ? '!p-3.5' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <span className="badge violet !text-[10px]">{t('dailyBriefing')}</span>
        <div className="flex gap-1.5">
          <button className="btn-ghost !py-1 !px-3 !text-xs" disabled={busy} onClick={() => load(false)}>
            {busy ? '…' : brief ? 'Refresh' : 'Generate'}
          </button>
          <button className="btn-ai !py-1 !px-3 !text-xs" disabled={busy} onClick={() => load(true)}>
            <IconVolume size={13} /> Speak
          </button>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-ink-soft m-0">
        {brief ? brief.text : 'Get a personalized Sarvam 105B coaching pulse spoken by Bulbul TTS based on your live streak & stats.'}
      </p>
    </div>
  )
}

export function Charts({ tick, compact = false }) {
  const [w, setW] = useState(null)
  useEffect(() => { api('/week').then(setW).catch(() => {}) }, [tick])
  if (!w) return null
  const max = Math.max(1, ...w.days.map(d => d.reps))
  const { squat = 0, pushup = 0, curl = 0, lunge = 0, press = 0, jj = 0 } = w.kinds
  const sum = squat + pushup + curl + lunge + press + jj
  const total = sum || 1
  const a = (squat / total) * 100
  const b = a + (pushup / total) * 100
  const c = b + (curl / total) * 100

  return (
    <div className={`grid ${compact ? 'grid-cols-1 lg:grid-cols-2 gap-3' : 'md:grid-cols-2 gap-4 my-4'}`}>
      <div className={`panel ${compact ? '!p-3.5' : ''}`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold m-0">Weekly Reps</h3>
          <span className="badge gold !text-[10px]">{sum} total</span>
        </div>
        <div className="bars" style={compact ? { height: '98px' } : undefined}>
          {w.days.map((d, i) => (
            <div key={i}>
              <b>{d.reps}</b>
              <i style={{ height: `${(d.reps / max) * (compact ? 58 : 90) + 6}px` }} />
              <span>{d.day}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={`panel ${compact ? '!p-3.5' : ''}`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold m-0">Training Mix</h3>
          <Ring value={sum} max={Math.max(100, sum)} size={40} stroke={4.5} label={sum ? 'ON' : '0'} color="#2ce6a8" />
        </div>
        <div className="flex items-center gap-4">
          <div className="donut" style={{ width: compact ? 84 : 104, height: compact ? 84 : 104, background: sum ? `conic-gradient(#ffb547 0 ${a}%, #2ce6a8 0 ${b}%, #8b6bff 0 ${c}%, #38bdf8 0)` : 'rgba(255,255,255,0.08)' }} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
            <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-[#ffb547]" />Squats <b>{squat}</b></span>
            <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-[#2ce6a8]" />Push-ups <b>{pushup}</b></span>
            <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-[#8b6bff]" />Curls <b>{curl}</b></span>
            <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]" />More <b>{lunge + press + jj}</b></span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Hub() {
  return null
}
