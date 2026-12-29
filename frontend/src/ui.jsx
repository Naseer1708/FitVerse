import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

// Toast notification system
const ToastCtx = createContext(() => {})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)
  const push = useCallback((msg, kind = 'ok') => {
    const id = ++idRef.current
    setToasts(list => [...list.slice(-3), { id, msg, kind }])
    setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), 3400)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map(t => <div key={t.id} className={`toast ${t.kind}`}>{t.kind === 'ok' ? '✓ ' : t.kind === 'err' ? '⚠ ' : '✦ '}{t.msg}</div>)}
      </div>
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)

// Smooth animated numeric counter
export function Counter({ value = 0, duration = 900, suffix = '', prefix = '' }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const target = Number(value) || 0
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(target); return }
    const start = performance.now()
    let raf
    const tick = now => {
      const p = Math.min(1, (now - start) / duration)
      const ease = 1 - Math.pow(1 - p, 3)
      setShown(Math.round(target * ease))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return <>{prefix}{shown.toLocaleString()}{suffix}</>
}

// Animated audio waveform
export const Waveform = ({ active = false }) => (
  <span className={`wave ${active ? '' : 'idle'}`} aria-hidden="true">
    <i /><i /><i /><i /><i /><i />
  </span>
)

// Ambient floating aurora backdrop
export const AuroraBackdrop = () => (
  <div className="aurora-layer" aria-hidden="true">
    <div className="aurora-orb one" />
    <div className="aurora-orb two" />
    <div className="aurora-orb three" />
  </div>
)

// Circular SVG progress ring
export function Ring({ value = 0, max = 100, size = 72, stroke = 7, color = '#ffb547', label }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.min(1, Math.max(0, value / Math.max(1, max)))
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)' }} />
      </svg>
      <span className="num text-sm font-bold absolute">{label ?? `${Math.round(pct * 100)}%`}</span>
    </div>
  )
}

export function playAudioBase64(audio) {
  if (!audio) return false
  try {
    const el = new Audio('data:audio/wav;base64,' + audio)
    el.play().catch(() => {})
    return true
  } catch {
    return false
  }
}

export function speakBrowserFallback(text, lang = 'en-IN') {
  if (typeof speechSynthesis === 'undefined' || !text) return
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang
    u.rate = 1.04
    speechSynthesis.speak(u)
  } catch {}
}
