import { useEffect, useState } from 'react'
import Avatar from './Avatar'
import { LangSwitcher, useI18n } from './i18n'
import { AuroraBackdrop, Counter } from './ui'
import { observeReveals } from './fx'

const WORDS = ['नमस्ते', 'নমস্কার', 'வணக்கம்', 'నమస్తే', 'ನಮಸ್ಕಾರ', 'നമസ്കാരം', 'नमस्कार', 'નમસ્તે', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', 'ନମସ୍କାର', 'السلام علیکم', 'Welcome']
const MOVES = [['squat', 'Squats'], ['pushup', 'Push-ups'], ['curl', 'Curls']]

const BENTO = [
  { icon: '📷', tag: 'Computer Vision', title: 'On-Device Pose Counter', desc: 'MediaPipe counts every squat, push-up and curl directly in your browser. Zero video ever leaves your device.', span: 'md:col-span-2', hue: 32 },
  { icon: '🎙️', tag: 'Saaras + Bulbul', title: 'Voice-First AI Coach', desc: 'Speak in Hinglish or 19 Indian languages. Hear instant coaching replies spoken aloud via Bulbul v4 Flash.', span: '', hue: 262 },
  { icon: '🧬', tag: 'Sarvam 105B', title: 'Resolution Architect', desc: 'Generates your personalized 7-day home workout & Desi Indian meal blueprint tailored to your diet and goal.', span: '', hue: 158 },
  { icon: '⚔️', tag: 'Multiplayer 3D', title: '4-Player Squad Arena', desc: 'Train inside a live 3D gym with online friends, quick match 60-second rep battles, and climb to The Conqueror.', span: 'md:col-span-2', hue: 332 },
  { icon: '🥗', tag: 'Document AI', title: 'Scan Labels & Desi Meals', desc: 'Snap any nutrition label for OCR extraction or type "2 masala dosa" for instant AI calorie & macro estimates.', span: '', hue: 196 },
  { icon: '🛡️', tag: 'Sarvam Prism', title: 'Safe Multilingual Chat', desc: 'Global chat screened in real time by Sarvam Prism and translated across 19 Indian languages with one click.', span: '', hue: 46 },
]

const SARVAM_STACK = [
  ['Saaras v4', 'STT', 'Codemix voice input'],
  ['Sarvam 105B', 'LLM', 'Tools, plans & nutrition'],
  ['Mayura v1', 'MT', '11 Indian languages'],
  ['Sarvam Translate', 'MT+', '8 extended languages'],
  ['Bulbul v4 Flash', 'TTS', 'Natural Indian voice'],
  ['Document AI', 'OCR', 'Nutrition label scan'],
  ['Sarvam Prism', 'Guard', 'Real-time moderation'],
]

export default function Landing({ children }) {
  const { t } = useI18n()
  const [move, setMove] = useState(0)
  const [gender, setGender] = useState('female')
  const [mins, setMins] = useState(25)
  const [days, setDays] = useState(5)

  useEffect(() => {
    const id = setInterval(() => setMove(m => (m + 1) % 3), 5600)
    observeReveals()
    return () => clearInterval(id)
  }, [])

  const projReps = Math.round(mins * days * 12.8 * 2.2) // 90-day estimate
  const projKcal = Math.round(projReps * 0.31)
  const projTier = projReps >= 1000 ? 'Elite' : projReps >= 750 ? 'Athletic' : projReps >= 500 ? 'Fit' : 'Active'

  return (
    <div className="landing">
      <AuroraBackdrop />
      <header className="landing-nav">
        <a href="#top" className="logo"><span className="logo-mark">F</span>FITVERSE</a>
        <div className="hidden md:flex items-center gap-5 text-sm font-semibold text-mute">
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#sarvam" className="hover:text-white transition">Sarvam AI</a>
          <a href="#planner" className="hover:text-white transition">Calculator</a>
        </div>
        <div className="flex items-center gap-2">
          <LangSwitcher />
          <a className="btn" href="#join">{t('enterArena')}</a>
        </div>
      </header>

      <div id="top" className="hero-grid">
        <div>
          <span className="badge violet"><i className="live-dot" />{t('sarvamPowered')}</span>
          <h1 className="hero-title">
            <span style={{ animationDelay: '0s' }}>{t('heroL1')}</span>
            <span style={{ animationDelay: '0.14s' }}>{t('heroL2')}</span>
            <span className="text-gradient" style={{ animationDelay: '0.28s' }}>{t('heroL3')}</span>
          </h1>
          <p className="text-lg text-mute max-w-xl mb-6">{t('heroSub')}</p>
          <div className="flex flex-wrap gap-3 mb-8">
            <a className="btn" href="#join">{t('enterArena')} →</a>
            <a className="btn-ghost" href="#sarvam">Explore 7 Sarvam APIs</a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              [19, 'Indian Languages', '+'],
              [7, 'Sarvam Products', ''],
              [100, 'On-Device Privacy', '%'],
              [4, 'Player 3D Arena', 'P'],
            ].map(([n, label, suf]) => (
              <div key={label} className="panel tilt-card !p-3.5">
                <div className="num text-2xl font-bold text-gold"><Counter value={n} suffix={suf} /></div>
                <div className="text-xs text-mute">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="stage orb">
          <div className="orb-ring" />
          <div className="orb-hud">
            <span className="badge emerald"><i className="live-dot" />3D Mirror Active</span>
            <span className="badge gold">{MOVES[move][1]}</span>
          </div>
          <Avatar gender={gender} demo={MOVES[move][0]} />
          <div className="orb-controls">
            {MOVES.map(([k, n], i) => (
              <button key={k} aria-pressed={i === move} onClick={() => setMove(i)}>{n}</button>
            ))}
            <button onClick={() => setGender(g => g === 'male' ? 'female' : 'male')}>
              {gender === 'female' ? '♂ Male' : '♀ Female'}
            </button>
          </div>
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...WORDS, ...WORDS].map((w, i) => (
            <span key={i} className="inline-flex items-center gap-6">{w}<span className="sep">✦</span></span>
          ))}
        </div>
      </div>

      <section id="features" className="!bg-transparent !border-0 !shadow-none !p-0 my-12" data-reveal>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="badge gold mb-2">Built for India</span>
            <h2 className="!text-3xl md:!text-4xl font-extrabold !m-0">Everything your fitness resolution needs.</h2>
          </div>
          <p className="text-mute max-w-md text-sm">Computer vision, 3D avatars, GPS running, nutrition OCR, multiplayer squads, and multilingual voice AI unified in one arena.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {BENTO.map(card => (
            <article key={card.title} className={`panel tilt-card ${card.span}`} style={{ background: `linear-gradient(155deg, hsla(${card.hue}, 55%, 18%, 0.55), rgba(10, 13, 22, 0.9))` }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl">{card.icon}</span>
                <span className="badge">{card.tag}</span>
              </div>
              <h3 className="text-xl mb-1.5">{card.title}</h3>
              <p className="text-mute text-sm leading-relaxed">{card.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="sarvam" className="glow-card my-12 !p-6 md:!p-8" data-reveal>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <span className="badge violet mb-2">Deep AI Architecture</span>
            <h2 className="!text-2xl md:!text-3xl !m-0">7 Sarvam AI products at the heart of every workflow.</h2>
          </div>
          <span className="badge emerald"><i className="live-dot" />Backend-secured keys</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {SARVAM_STACK.map(([name, role, desc], idx) => (
            <div key={name} className="rounded-2xl p-3.5 border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] transition">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-gold">0{idx + 1}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-200">{role}</span>
              </div>
              <b className="block text-sm font-bold text-white">{name}</b>
              <small className="text-xs text-mute">{desc}</small>
            </div>
          ))}
        </div>
      </section>

      <section id="planner" className="my-12 !p-6 md:!p-8" data-reveal>
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="badge gold mb-2">90-Day Projection</span>
            <h2 className="!text-2xl md:!text-3xl !mb-2">Preview your New Year transformation.</h2>
            <p className="text-mute text-sm mb-5">Slide your daily commitment to estimate clean camera-counted reps and tier progression inside FitVerse.</p>
            <label className="block text-sm mb-4">
              <div className="flex justify-between mb-1"><span>Minutes per workout</span><b className="text-gold">{mins} min</b></div>
              <input type="range" min="10" max="60" value={mins} onChange={e => setMins(+e.target.value)} className="w-full accent-[#ffb547]" />
            </label>
            <label className="block text-sm">
              <div className="flex justify-between mb-1"><span>Days per week</span><b className="text-gold">{days} days</b></div>
              <input type="range" min="2" max="7" value={days} onChange={e => setDays(+e.target.value)} className="w-full accent-[#2ce6a8]" />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="panel !p-4 text-center">
              <div className="num text-3xl font-bold text-gold"><Counter value={projReps} duration={450} /></div>
              <div className="text-xs text-mute mt-1">Est. 90d reps</div>
            </div>
            <div className="panel !p-4 text-center">
              <div className="num text-3xl font-bold text-emerald"><Counter value={projKcal} duration={450} /></div>
              <div className="text-xs text-mute mt-1">Est. kcal</div>
            </div>
            <div className="panel !p-4 text-center">
              <div className="num text-2xl font-bold text-violet">{projTier}</div>
              <div className="text-xs text-mute mt-1">Avatar Tier</div>
            </div>
            <div className="col-span-3 flex justify-center mt-2">
              <a className="btn" href="#join">Claim your free arena profile →</a>
            </div>
          </div>
        </div>
      </section>

      <div id="join" className="my-12" data-reveal>{children}</div>
    </div>
  )
}
