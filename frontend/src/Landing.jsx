import { useEffect, useState } from 'react'
import Avatar from './Avatar'
import { LangSwitcher, useI18n } from './i18n'
import { Counter } from './ui'
import { observeReveals } from './fx'
import {
  IconCamera, IconMic, IconPlan, IconSwords, IconNutrition, IconShield,
  IconArrowRight, IconSpark, IconFemale, IconMale, IconStethoscope,
} from './Icons'

const WORDS = ['नमस्ते', 'নমস্কার', 'வணக்கம்', 'నమస్తే', 'ನಮಸ್ಕಾರ', 'നമസ്കാരം', 'नमस्कार', 'નમસ્તે', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', 'ନମସ୍କାର', 'السلام علیکم', 'Welcome']
const MOVES = [['squat', 'Squats'], ['pushup', 'Push-ups'], ['curl', 'Curls'], ['lunge', 'Lunges'], ['press', 'Press'], ['jj', 'Jacks']]

const BENTO = [
  { Icon: IconCamera, tag: 'On-Device Vision', title: '6 Camera-Counted Exercises', desc: 'Squats, push-ups, bicep curls, lunges, shoulder press & jumping jacks counted locally in your browser. Zero video leaves your device.', span: 'md:col-span-2' },
  { Icon: IconMic, tag: 'Saaras + Bulbul', title: 'Speaking 3D Coach Avatar', desc: 'Talk in Hinglish or 19 Indian languages. Watch your 3D coach avatar speak back using your chosen coach voice persona.', span: '' },
  { Icon: IconPlan, tag: 'Sarvam 105B', title: 'AI Resolution Architect', desc: 'Generates a personalized 7-day home workout & Desi Indian meal blueprint (Veg, Eggetarian, Non-Veg, Jain) with spoken mantra.', span: '' },
  { Icon: IconSwords, tag: 'Multiplayer 3D', title: '4-Slot Squad Arena', desc: 'Train inside a realistic 3D gym where online friends replace AI athletes automatically, invite friends to empty slots & battle live.', span: 'md:col-span-2' },
  { Icon: IconStethoscope, tag: 'Health Zone', title: '3D Doctor Wellness Guide', desc: 'Consult Dr. Ananya for Indian food intake, hydration targets & recovery guidance based on your real daily logs.', span: '' },
  { Icon: IconNutrition, tag: 'Document AI', title: 'Label OCR & Desi Meals', desc: 'Scan any nutrition label PDF/photo or describe an Indian meal for instant calories & macro breakdowns before confirming.', span: '' },
  { Icon: IconShield, tag: 'Sarvam Prism', title: 'Safe Multilingual Chat', desc: 'Real-time chat with Saaras voice dictation, Sarvam Prism safety screening, and 19-language translation.', span: '' },
]

const SARVAM_STACK = [
  ['Saaras v4', 'STT', 'Coach & Dictate fallback'],
  ['Sarvam Dictate', 'Dictate', 'Chat & feedback voice typing'],
  ['Sarvam 105B', 'LLM', 'Coach, Doctor & Plans'],
  ['Mayura v1', 'MT', '11 Indian languages'],
  ['Sarvam Translate', 'MT+', '8 extended languages'],
  ['Bulbul v4 Flash', 'TTS', 'Speaking avatars & cues'],
  ['Document AI', 'OCR', 'Nutrition label scan'],
  ['Sarvam Prism', 'Guard', 'Chat safety moderation'],
  ['Sarvam Voice Agents', 'Agent', 'Live coach calls'],
]

export default function Landing({ children }) {
  const { t } = useI18n()
  const [move, setMove] = useState(0)
  const [gender, setGender] = useState('female')
  const [mins, setMins] = useState(25)
  const [days, setDays] = useState(5)

  useEffect(() => {
    const id = setInterval(() => setMove(m => (m + 1) % MOVES.length), 4800)
    observeReveals()
    return () => clearInterval(id)
  }, [])

  const projReps = Math.round(mins * days * 12.8 * 2.2)
  const projKcal = Math.round(projReps * 0.31)
  const projTier = projReps >= 1000 ? 'Elite' : projReps >= 750 ? 'Athletic' : projReps >= 500 ? 'Fit' : 'Active'

  return (
    <div className="landing">
      <header className="landing-nav">
        <a href="#top" className="logo"><span className="logo-mark">F</span>FITVERSE</a>
        <div className="hidden md:flex items-center gap-6 text-[15px] font-semibold text-[#3f4659]">
          <a href="#features" className="hover:text-[#9a3412] transition no-underline">Features</a>
          <a href="#sarvam" className="hover:text-[#9a3412] transition no-underline">Sarvam AI</a>
          <a href="#planner" className="hover:text-[#9a3412] transition no-underline">Calculator</a>
        </div>
        <div className="flex items-center gap-2.5">
          <LangSwitcher />
          <a className="btn" href="#join">{t('enterArena')}</a>
        </div>
      </header>

      <div id="top" className="hero-grid">
        <div>
          <span className="badge violet"><i className="live-dot" />{t('sarvamPowered')}</span>
          <h1 className="hero-title">
            <span style={{ animationDelay: '0s' }}>{t('heroL1')}</span>
            <span style={{ animationDelay: '0.12s' }}>{t('heroL2')}</span>
            <span className="text-gradient" style={{ animationDelay: '0.24s' }}>{t('heroL3')}</span>
          </h1>
          <p className="text-lg text-[#454d61] max-w-xl mb-6 leading-relaxed">{t('heroSub')}</p>
          <div className="flex flex-wrap gap-3 mb-8">
            <a className="btn" href="#join">{t('enterArena')} <IconArrowRight size={17} /></a>
            <a className="btn-ghost" href="#sarvam"><IconSpark size={17} /> Explore Sarvam Stack</a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              [19, 'Indian Languages', '+'],
              [8, 'Sarvam Features', ''],
              [6, 'Live Exercises', ''],
              [100, 'Browser Privacy', '%'],
            ].map(([n, label, suf]) => (
              <div key={label} className="panel card-accent tilt-card !p-3.5">
                <div className="num text-2xl font-extrabold text-[#9a3412]"><Counter value={n} suffix={suf} /></div>
                <div className="text-xs font-medium text-[#545d72]">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="stage orb">
          <div className="orb-hud">
            <span className="badge emerald !bg-black/60 !text-emerald-300"><i className="live-dot" />Stylized 3D Rig</span>
            <span className="badge gold !bg-black/60 !text-amber-300">{MOVES[move][1]}</span>
          </div>
          <Avatar gender={gender} demo={MOVES[move][0]} />
          <div className="orb-controls">
            {MOVES.map(([k, n], i) => (
              <button key={k} aria-pressed={i === move} onClick={() => setMove(i)}>{n}</button>
            ))}
            <button onClick={() => setGender(g => (g === 'male' ? 'female' : 'male'))}>
              {gender === 'female' ? <><IconMale size={15} /> Male</> : <><IconFemale size={15} /> Female</>}
            </button>
          </div>
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...WORDS, ...WORDS].map((w, i) => (
            <span key={i} className="inline-flex items-center gap-6">{w}<span className="text-[#7c3aed]">•</span></span>
          ))}
        </div>
      </div>

      <section id="features" className="!bg-transparent !border-0 !shadow-none !p-0 my-12" data-reveal>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="badge gold mb-2">Built for India</span>
            <h2 className="!text-3xl md:!text-4xl font-extrabold !m-0 text-[#111521]">Everything your New Year resolution needs.</h2>
          </div>
          <p className="text-[#545d72] max-w-md text-sm">Computer vision, speaking 3D avatars, GPS running, live badge contests, health doctor AI, and multilingual voice coaching unified in one platform.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {BENTO.map(({ Icon, tag, title, desc, span }) => (
            <article key={title} className={`panel card-accent tilt-card ${span}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="w-11 h-11 rounded-xl grid place-items-center bg-[#ffb547]/20 text-[#9a3412] border border-[#d97706]/25">
                  <Icon size={22} />
                </div>
                <span className="badge">{tag}</span>
              </div>
              <h3 className="text-xl font-bold mb-1.5 text-[#111521]">{title}</h3>
              <p className="text-[#545d72] text-sm leading-relaxed">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="sarvam" className="my-12 !p-6 md:!p-8" data-reveal>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <span className="badge violet mb-2">Deep AI Architecture</span>
            <h2 className="!text-2xl md:!text-3xl !m-0 text-[#111521]">Sarvam AI powers every screen — not a single tacked-on call.</h2>
          </div>
          <span className="badge emerald"><i className="live-dot" />Backend-secured keys</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SARVAM_STACK.map(([name, role, desc], idx) => (
            <div key={name} className="rounded-2xl p-4 border border-[#131722]/10 bg-[#faf7f1] hover:border-[#d97706]/45 transition">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-extrabold text-[#9a3412]">0{idx + 1}</span>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#7c3aed]/12 text-[#5b21b6]">{role}</span>
              </div>
              <b className="block text-sm font-bold text-[#111521]">{name}</b>
              <small className="text-xs text-[#545d72]">{desc}</small>
            </div>
          ))}
        </div>
      </section>

      <section id="planner" className="my-12 !p-6 md:!p-8" data-reveal>
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="badge gold mb-2">90-Day Projection</span>
            <h2 className="!text-2xl md:!text-3xl !mb-2 text-[#111521]">Preview your New Year transformation.</h2>
            <p className="text-[#545d72] text-sm mb-5">Slide your daily commitment to estimate clean camera-counted reps and tier progression inside FitVerse.</p>
            <label className="block text-sm font-semibold mb-4 text-[#1e2433]">
              <div className="flex justify-between mb-1"><span>Minutes per workout</span><b className="text-[#9a3412]">{mins} min</b></div>
              <input type="range" min="10" max="60" value={mins} onChange={e => setMins(+e.target.value)} className="w-full accent-[#d97706]" />
            </label>
            <label className="block text-sm font-semibold text-[#1e2433]">
              <div className="flex justify-between mb-1"><span>Days per week</span><b className="text-[#047857]">{days} days</b></div>
              <input type="range" min="2" max="7" value={days} onChange={e => setDays(+e.target.value)} className="w-full accent-[#059669]" />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="panel !p-4 text-center">
              <div className="num text-3xl font-extrabold text-[#9a3412]"><Counter value={projReps} duration={420} /></div>
              <div className="text-xs text-[#545d72] mt-1">Est. 90d reps</div>
            </div>
            <div className="panel !p-4 text-center">
              <div className="num text-3xl font-extrabold text-[#047857]"><Counter value={projKcal} duration={420} /></div>
              <div className="text-xs text-[#545d72] mt-1">Est. kcal</div>
            </div>
            <div className="panel !p-4 text-center">
              <div className="num text-2xl font-extrabold text-[#5b21b6]">{projTier}</div>
              <div className="text-xs text-[#545d72] mt-1">Avatar Tier</div>
            </div>
            <div className="col-span-3 flex justify-center mt-2">
              <a className="btn" href="#join">Claim your free arena profile <IconArrowRight size={16} /></a>
            </div>
          </div>
        </div>
      </section>

      <div id="join" className="my-12" data-reveal>{children}</div>
    </div>
  )
}
