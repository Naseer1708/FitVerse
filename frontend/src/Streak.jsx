import { useEffect, useState } from 'react'
import { api } from './api'

const iso = d => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

export default function Streak({ tick }) {
  const [s, setS] = useState(null)
  useEffect(() => { api('/streak').then(setS).catch(() => {}) }, [tick])
  if (!s) return null
  const week = Array.from({ length: 7 }, (_, i) => new Date(Date.now() - (6 - i) * 864e5))
  const next = [3, 7, 14, 30, 100].find(n => n > s.current) || s.current + 100
  return (
    <div className="panel streak">
      <span className={`flame ${s.current ? 'lit' : ''}`}>🔥</span>
      <div className="min-w-[180px] flex-1 max-w-sm">
        <div className="flex items-baseline gap-2"><b>{s.current}</b><span className="font-bold text-ink-soft">day streak</span></div>
        <small className="mb-2">Best {s.longest} · {Math.max(0, next - s.current)} days to reach {next}</small>
        <progress value={s.current} max={next} />
      </div>
      <ol>
        {week.map(d => {
          const done = s.days.includes(iso(d))
          return (
            <li key={+d}>
              {d.toLocaleDateString('en', { weekday: 'narrow', timeZone: 'Asia/Kolkata' })}
              <i className={done ? 'done' : ''}>{done ? '✓' : ''}</i>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
