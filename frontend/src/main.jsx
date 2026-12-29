import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, NavLink, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api } from './api'
import './index.css'
import './fx'
import { I18nProvider, LangSwitcher, useI18n } from './i18n'
import { AuroraBackdrop, ToastProvider, useToast } from './ui'
import Landing from './Landing'
import Menu from './Menu'
import LiveCall from './LiveCall'
import AutoTranslate from './AutoTranslate'
import VoiceAgent from './VoiceAgent'
import { DobField, CountryField } from './Fields'
import Logo from './Logo'
import Portal from './Portal'
import { FeedbackButton, FeedbackList, Looks } from './More'
import TopActions from './TopActions'
import Journey from './Journey'
import Forgot from './Forgot'
import Chat from './Chat'
import Lobby from './Lobby'
import { Banner, Dock } from './Extra'
import Admin from './Admin'
import Events from './Events'
import ContestArena from './ContestArena'
import HealthZone from './HealthZone'
import Scan from './Scan'
import Studio from './Studio'
import { look, bulkFor } from './look'
import Run from './Run'
import Friends from './Friends'
import Workout from './Workout'
import Extras from './Extras'
import Planner from './Planner'
import SarvamHub from './SarvamHub'
import { IconArrowLeft, IconLogout, IconArrowRight } from './Icons'

function Auth({ onDone }) {
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(location.hash.startsWith('#reset='))
  const toast = useToast()

  const [show, setShow] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const data = await api(isNew ? '/auth/register' : '/auth/login', Object.fromEntries(new FormData(e.target)))
      sessionStorage.setItem('token', data.token)
      toast(`Welcome ${data.user.username}!`)
      onDone(data.user)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const input = (name, type, label, extra) => (
    <label className="block text-sm">
      <span className="block mb-1 font-semibold">{label}</span>
      <input className="field" name={name} type={type} required {...extra} />
    </label>
  )

  if (forgot) return <Forgot onBack={() => setForgot(false)} />
  return (
    <main className="max-w-md mx-auto panel authcard space-y-5 !p-7">
      <div className="text-center space-y-1">
        <div className="inline-flex items-center gap-2 logo justify-center"><Logo />FITVERSE</div>
        <p className="text-mute text-sm">Your body. Your avatar. Your arena.</p>
      </div>
      <div className="grid grid-cols-2 p-1 rounded-xl bg-black/5 border border-black/10">
        <button type="button" onClick={() => { setNew(false); setError('') }} className={`py-2.5 rounded-lg text-sm font-bold cursor-pointer border-0 transition ${!isNew ? 'bg-[#ffb547] text-[#160c02]' : 'bg-transparent text-[#545d72]'}`}>Log in</button>
        <button type="button" onClick={() => { setNew(true); setError('') }} className={`py-2.5 rounded-lg text-sm font-bold cursor-pointer border-0 transition ${isNew ? 'bg-[#ffb547] text-[#160c02]' : 'bg-transparent text-[#545d72]'}`}>Create account</button>
      </div>
      <form onSubmit={submit} className="space-y-3.5">
        {isNew && input('username', 'text', 'Username (letters, numbers, _)', { pattern: '[A-Za-z0-9_]{3,20}', placeholder: 'arjun_fit' })}
        {input('email', isNew ? 'email' : 'text', isNew ? 'Email' : 'Username or email', { placeholder: isNew ? 'you@example.com' : 'arjun_fit or you@example.com', autoComplete: 'username' })}
        {input('password', show ? 'text' : 'password', 'Password', { minLength: isNew ? 8 : 1, placeholder: '••••••••' })}
        <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} /> Show password</label>
        {isNew && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="block mb-1 font-semibold">Gender</span>
              <select className="field" name="gender"><option value="female">Female</option><option value="male">Male</option></select>
            </label>
            <CountryField />
            <DobField />
          </div>
        )}
        {error && <p role="alert" className="text-sm text-rose-600 bg-rose-500/10 border border-rose-500/30 rounded-xl p-2.5">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Entering Arena…' : isNew ? <>Create Free Account <IconArrowRight size={16} /></> : <>Enter Arena <IconArrowRight size={16} /></>}</button>
      </form>
      {!isNew && (
        <div className="text-center">
          <button className="text-sm text-[#9a3412] font-semibold underline cursor-pointer bg-transparent border-0" onClick={() => setForgot(true)}>Forgot password?</button>
        </div>
      )}
    </main>
  )
}

const TIERS = ['Beginner', 'Active', 'Fit', 'Athletic', 'Elite']

function Home({ user, tick }) {
  const [d, setD] = useState(null), [error, setError] = useState('')
  useEffect(() => {
    Promise.all([api('/dashboard'), api('/leaderboard'), api('/friends')])
      .then(([stats, board, social]) => setD({ stats, me: board.me, mine: social.me }))
      .catch(e => setError(e.message))
  }, [tick])

  if (!d) {
    return error
      ? <p role="alert" className="p-6 text-rose-300">{error}</p>
      : <div className="space-y-4 p-8"><div className="skeleton h-80" /></div>
  }
  const { stats, me, mine } = d
  look.bulk = bulkFor(me.score)
  const tier = Math.min(4, Math.floor(me.score / 250))

  // Cleanly ends at "Outwork yesterday." with zero overflowing admin or extra sections!
  return <Journey user={user} stats={stats} me={me} mine={mine} tier={TIERS[tier]} tick={tick} />
}

function Shell({ user, children, onLogout }) {
  const { pathname, key } = useLocation()
  const go = useNavigate()
  const { t } = useI18n()
  const isHome = pathname === '/'
  return (
    <>
      <AuroraBackdrop />
      <header className="topnav !m-0">
        <NavLink to="/" className="logo"><Logo />FITVERSE</NavLink>
        <Menu user={user} />
        <div className="flex items-center gap-2 ml-auto">
          <TopActions user={user} />
          <LangSwitcher />
          <button className="icon-btn" onClick={onLogout} title={t('logout')} aria-label={t('logout')}>
            <IconLogout size={18} />
            <span className="hidden lg:inline">{t('logout')}</span>
          </button>
        </div>
      </header>
      <main className={`content ${isHome ? 'is-home' : 'pt-4'}`} key={pathname}>
        {!isHome && pathname !== '/rivalry' && <button className="back" onClick={() => go(key === 'default' ? '/' : -1)}><IconArrowLeft size={16} /> {t('back')}</button>}
        {!isHome && pathname !== '/rivalry' && <Banner path={pathname} />}
        {children}
      </main>
      <Dock />
      <FeedbackButton />
    </>
  )
}

function Dashboard({ user, onLogout }) {
  const [tick, setTick] = useState(0)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    setTimeout(() => setReady(true), 2500)
    Promise.allSettled([api('/avatar'), api('/leaderboard'), api('/looks')]).then(([style, board, more]) => {
      Object.assign(look, more.value)
      Object.assign(look, style.value, { bulk: bulkFor(board.value?.me?.score || 0) })
      setReady(true)
    })
  }, [])
  const saved = () => setTick(t => t + 1)
  const extra = show => <Extras key={show} show={show} tick={tick} onSaved={saved} />
  if (!ready) return <Portal />
  return (
    <HashRouter>
      <Shell user={user} onLogout={onLogout}>
        <Routes>
          <Route path="/" element={<Home user={user} tick={tick} />} />
          <Route path="/workout" element={<Workout onSaved={saved} gender={user.gender} />} />
          <Route path="/plan" element={<Planner />} />
          <Route path="/sarvam" element={<SarvamHub />} />
          <Route path="/health" element={<HealthZone gender={user.gender} />} />
          <Route path="/studio" element={<><Looks user={user} /><Studio gender={user.gender} /></>} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<ContestArena user={user} onSaved={saved} />} />
          <Route path="/rivalry" element={<Lobby user={user} onSaved={saved} />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/admin" element={user.role === 'admin' ? <><Admin /><FeedbackList /></> : <Navigate to="/" />} />
          <Route path="/run" element={<Run />} />
          <Route path="/coach" element={<><LiveCall />{extra('coach')}</>} />
          <Route path="/food" element={<div className="space-y-4">{extra('food')}<Scan onSaved={saved} /></div>} />
          <Route path="/board" element={extra('board')} />
          <Route path="/friends" element={<Friends tick={tick} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Shell>
    </HashRouter>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!sessionStorage.getItem('token'))
  useEffect(() => {
    if (loading) api('/auth/me').then(setUser).catch(() => sessionStorage.removeItem('token')).finally(() => setLoading(false))
  }, [])
  const [intro, setIntro] = useState(false)
  async function logout() {
    await api('/auth/logout', undefined, 'POST').catch(() => {})
    sessionStorage.removeItem('token'); setUser(null)
  }
  if (loading) return <Portal />
  return user ? <><Dashboard user={user} onLogout={logout} />{intro && <Portal onEnd={() => setIntro(false)} />}</>
    : <Landing><Auth onDone={u => { setIntro(true); setUser(u) }} /></Landing>
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider>
      <ToastProvider>
        <App />
      <AutoTranslate />
      <VoiceAgent />
      </ToastProvider>
    </I18nProvider>
  </StrictMode>
)
